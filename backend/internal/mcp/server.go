package mcp

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/google/uuid"
	mcpserver "github.com/mark3labs/mcp-go/server"
	"github.com/mcp-server-gateway/backend/internal/cache"
	"github.com/mcp-server-gateway/backend/internal/config"
	"github.com/mcp-server-gateway/backend/internal/executor"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type contextKey string

const (
	CtxSKKey contextKey = "sk_key"
)

type MCPServerManager struct {
	mcpServer  *mcpserver.MCPServer
	sseServer  *mcpserver.SSEServer
	httpServer *mcpserver.StreamableHTTPServer
	cache      *cache.ConfigCache
	executor   *executor.ToolExecutor
	skRepo     repository.SKKeyRepository
	logRepo    repository.CallLogRepository
	logger     *zap.Logger
	cfg        *config.MCPConfig
}

func NewMCPServerManager(
	cfg *config.MCPConfig,
	cache *cache.ConfigCache,
	executor *executor.ToolExecutor,
	skRepo repository.SKKeyRepository,
	logRepo repository.CallLogRepository,
	logger *zap.Logger,
) *MCPServerManager {
	mcpSrv := mcpserver.NewMCPServer(
		"mcp-server-gateway",
		"1.0.0",
		mcpserver.WithToolCapabilities(true),
	)

	mgr := &MCPServerManager{
		mcpServer: mcpSrv,
		cache:     cache,
		executor:  executor,
		skRepo:    skRepo,
		logRepo:   logRepo,
		logger:    logger,
		cfg:       cfg,
	}

	// Setup SSE server if enabled
	if cfg.EnableSSE() {
		mgr.sseServer = mcpserver.NewSSEServer(
			mcpSrv,
			mcpserver.WithBaseURL(fmt.Sprintf("http://localhost:%d", 8080)),
			mcpserver.WithSSEEndpoint(cfg.SSEEndpoint),
			mcpserver.WithMessageEndpoint(cfg.MessageEndpoint),
			mcpserver.WithSSEContextFunc(mgr.sseContextFunc),
		)
	}

	// Setup StreamableHTTP server if enabled
	if cfg.EnableStreamableHTTP() {
		mgr.httpServer = mcpserver.NewStreamableHTTPServer(
			mcpSrv,
			mcpserver.WithEndpointPath(cfg.StreamableEndpoint),
		)
	}

	return mgr
}

// RegisterRoutes mounts MCP endpoints on the Gin router.
func (m *MCPServerManager) RegisterRoutes(router *gin.Engine) {
	if m.sseServer != nil {
		router.GET(m.cfg.SSEEndpoint, gin.WrapF(m.sseServer.SSEHandler().ServeHTTP))
		router.POST(m.cfg.MessageEndpoint, gin.WrapF(m.sseServer.MessageHandler().ServeHTTP))
		m.logger.Info("MCP SSE endpoints registered",
			zap.String("sse", m.cfg.SSEEndpoint),
			zap.String("message", m.cfg.MessageEndpoint),
		)
	}

	if m.httpServer != nil {
		router.Any(m.cfg.StreamableEndpoint, gin.WrapH(m.httpServer))
		m.logger.Info("MCP StreamableHTTP endpoint registered",
			zap.String("endpoint", m.cfg.StreamableEndpoint),
		)
	}
}

// RefreshTools reloads all tools from cache into the MCP server.
func (m *MCPServerManager) RefreshTools() {
	tools := m.cache.GetAllTools()

	var serverTools []mcpserver.ServerTool
	for _, tool := range tools {
		mcpTool := mcp.NewToolWithRawSchema(
			tool.Name,
			tool.Description,
			json.RawMessage(tool.InputSchema),
		)

		toolCopy := *tool
		handler := m.createToolHandler(toolCopy)

		serverTools = append(serverTools, mcpserver.ServerTool{
			Tool:    mcpTool,
			Handler: handler,
		})
	}

	m.mcpServer.SetTools(serverTools...)
	m.logger.Info("MCP tools refreshed", zap.Int("count", len(serverTools)))
}

// WatchCacheEvents listens for cache changes and refreshes tools.
func (m *MCPServerManager) WatchCacheEvents(ctx context.Context) {
	for {
		select {
		case <-ctx.Done():
			return
		case event, ok := <-m.cache.Events():
			if !ok {
				return
			}
			switch event.Type {
			case cache.EventToolCreated, cache.EventToolUpdated, cache.EventToolDeleted,
				cache.EventAppCreated, cache.EventAppUpdated, cache.EventAppDeleted:
				m.RefreshTools()
			}
		}
	}
}

func (m *MCPServerManager) createToolHandler(tool model.Tool) mcpserver.ToolHandlerFunc {
	return func(ctx context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
		// Validate SK key from context
		skKey, ok := ctx.Value(CtxSKKey).(*model.SKKey)
		if !ok {
			return mcp.NewToolResultError("authentication required: provide key parameter"), nil
		}

		// Check app access
		if !m.hasAppAccess(skKey, tool.AppID) {
			return mcp.NewToolResultError("access denied: SK key does not have access to this tool's application"), nil
		}

		// Execute tool
		traceID := uuid.New().String()
		args := req.GetArguments()
		result, err := m.executor.Execute(ctx, tool, args)
		if err != nil {
			m.logger.Error("tool execution failed",
				zap.String("tool", tool.Name),
				zap.String("trace_id", traceID),
				zap.Error(err),
			)
			return mcp.NewToolResultError(fmt.Sprintf("tool execution failed: %v", err)), nil
		}

		// Log the call asynchronously
		go m.logCall(skKey.ID, tool.ID, traceID, args, result)

		if result.Error != "" {
			return mcp.NewToolResultError(result.Error), nil
		}

		return mcp.NewToolResultText(result.Body), nil
	}
}

func (m *MCPServerManager) hasAppAccess(skKey *model.SKKey, appID string) bool {
	if len(skKey.AppIDs) == 0 {
		return true // Empty app_ids means access to all apps
	}

	var appIDs []string
	if err := json.Unmarshal(skKey.AppIDs, &appIDs); err != nil {
		return false
	}

	for _, id := range appIDs {
		if id == appID {
			return true
		}
	}
	return false
}

func (m *MCPServerManager) logCall(skKeyID, toolID, traceID string, args map[string]any, result *executor.ExecuteResult) {
	reqParams, _ := json.Marshal(args)
	respData, _ := json.Marshal(map[string]interface{}{
		"status_code": result.StatusCode,
		"body":        result.Body,
		"headers":     result.Headers,
	})

	callLog := &model.CallLog{
		SKKeyID:       skKeyID,
		ToolID:        toolID,
		TraceID:       traceID,
		RequestParams: reqParams,
		ResponseData:  respData,
		StatusCode:    result.StatusCode,
		DurationMs:    result.DurationMs,
		ErrorMessage:  result.Error,
		CreatedAt:     time.Now(),
	}

	if err := m.logRepo.Create(callLog); err != nil {
		m.logger.Error("failed to log call", zap.Error(err))
	}
}

// sseContextFunc extracts SK key from URL query params and injects into context.
func (m *MCPServerManager) sseContextFunc(ctx context.Context, r *http.Request) context.Context {
	key := r.URL.Query().Get("key")
	if key == "" {
		return ctx
	}

	skKey, err := m.skRepo.ValidateKey(key)
	if err != nil {
		m.logger.Warn("invalid SK key", zap.String("key", key))
		return ctx
	}

	return context.WithValue(ctx, CtxSKKey, skKey)
}
