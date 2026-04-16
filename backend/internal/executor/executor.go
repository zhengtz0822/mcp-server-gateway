package executor

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/go-resty/resty/v2"
	"github.com/mcp-server-gateway/backend/internal/cache"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/pkg/template"
	"gorm.io/datatypes"
)

type ToolExecutor struct {
	client *resty.Client
	cache  *cache.ConfigCache
}

func NewToolExecutor(cache *cache.ConfigCache) *ToolExecutor {
	client := resty.New().
		SetTimeout(30 * time.Second).
		SetRetryCount(0)

	return &ToolExecutor{
		client: client,
		cache:  cache,
	}
}

type ExecuteResult struct {
	StatusCode int               `json:"status_code"`
	Body       string            `json:"body"`
	Headers    map[string]string `json:"headers"`
	DurationMs int               `json:"duration_ms"`
	Error      string            `json:"error,omitempty"`
}

func (e *ToolExecutor) Execute(ctx context.Context, tool model.Tool, args map[string]any) (*ExecuteResult, error) {
	app := e.cache.GetApp(tool.AppID)
	if app == nil {
		return nil, fmt.Errorf("app not found: %s", tool.AppID)
	}

	// Build full URL
	path := template.Render(tool.Path, args)
	url := app.BaseURL + path

	// Create request with per-tool timeout
	client := resty.New().
		SetTimeout(time.Duration(tool.Timeout) * time.Second).
		SetRetryCount(tool.RetryCount)
	req := client.R().SetContext(ctx)

	// Apply app-level auth
	e.applyAuth(req, app, args)

	// Apply tool-level headers
	e.applyHeaders(req, tool.Headers, args)

	// Apply query params
	e.applyQueryParams(req, tool.QueryParams, args)

	// Apply body template
	if tool.Method != "GET" && len(tool.BodyTemplate) > 0 {
		body := template.RenderJSON(datatypes.JSON(tool.BodyTemplate), args)
		req.SetBody(body)
		req.SetHeader("Content-Type", "application/json")
	}

	// Execute request
	start := time.Now()
	var resp *resty.Response
	var err error

	switch tool.Method {
	case "GET":
		resp, err = req.Get(url)
	case "POST":
		resp, err = req.Post(url)
	case "PUT":
		resp, err = req.Put(url)
	case "DELETE":
		resp, err = req.Delete(url)
	case "PATCH":
		resp, err = req.Patch(url)
	default:
		resp, err = req.Get(url)
	}

	duration := time.Since(start)

	result := &ExecuteResult{
		DurationMs: int(duration.Milliseconds()),
	}

	if err != nil {
		result.Error = err.Error()
		return result, nil
	}

	result.StatusCode = resp.StatusCode()
	result.Body = resp.String()

	// Extract response headers
	headers := make(map[string]string)
	for k, v := range resp.Header() {
		if len(v) > 0 {
			headers[k] = v[0]
		}
	}
	result.Headers = headers

	// Process response based on response mode
	result.Body = e.processResponse(result.Body, tool)

	return result, nil
}

func (e *ToolExecutor) applyAuth(req *resty.Request, app *model.App, args map[string]any) {
	if app.AuthType == "none" || len(app.AuthConfig) == 0 {
		return
	}

	var authConfig map[string]interface{}
	if err := json.Unmarshal(app.AuthConfig, &authConfig); err != nil {
		return
	}

	switch app.AuthType {
	case "bearer":
		if token, ok := authConfig["token"].(string); ok {
			token = template.Render(token, args)
			req.SetAuthToken(token)
		}
	case "api_key":
		if headerName, ok := authConfig["header_name"].(string); ok {
			if headerValue, ok := authConfig["header_value"].(string); ok {
				headerValue = template.Render(headerValue, args)
				req.SetHeader(headerName, headerValue)
			}
		}
	case "basic":
		if username, ok := authConfig["username"].(string); ok {
			if password, ok := authConfig["password"].(string); ok {
				req.SetBasicAuth(username, password)
			}
		}
	}
}

func (e *ToolExecutor) applyHeaders(req *resty.Request, headersJSON datatypes.JSON, args map[string]any) {
	if len(headersJSON) == 0 {
		return
	}
	rendered := template.RenderJSON(headersJSON, args)
	var headers map[string]string
	if err := json.Unmarshal(rendered, &headers); err != nil {
		return
	}
	for k, v := range headers {
		req.SetHeader(k, v)
	}
}

func (e *ToolExecutor) applyQueryParams(req *resty.Request, queryParamsJSON datatypes.JSON, args map[string]any) {
	if len(queryParamsJSON) == 0 {
		return
	}
	rendered := template.RenderJSON(queryParamsJSON, args)
	var params map[string]string
	if err := json.Unmarshal(rendered, &params); err != nil {
		return
	}
	req.SetQueryParams(params)
}

func (e *ToolExecutor) processResponse(body string, tool model.Tool) string {
	switch tool.ResponseMode {
	case "text":
		return body
	case "path":
		if tool.ResponsePath == "" {
			return body
		}
		var data interface{}
		if err := json.Unmarshal([]byte(body), &data); err != nil {
			return body
		}
		result := extractByPath(data, tool.ResponsePath)
		if b, err := json.Marshal(result); err == nil {
			return string(b)
		}
		return body
	default: // "full"
		return body
	}
}

func extractByPath(data interface{}, path string) interface{} {
	parts := splitPath(path)
	current := data
	for _, part := range parts {
		switch v := current.(type) {
		case map[string]interface{}:
			if next, ok := v[part]; ok {
				current = next
			} else {
				return nil
			}
		case []interface{}:
			return nil
		default:
			return nil
		}
	}
	return current
}

func splitPath(path string) []string {
	var parts []string
	current := ""
	for _, ch := range path {
		if ch == '.' {
			if current != "" {
				parts = append(parts, current)
				current = ""
			}
		} else {
			current += string(ch)
		}
	}
	if current != "" {
		parts = append(parts, current)
	}
	return parts
}
