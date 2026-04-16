package response

// APIResponse is the standard API response format.
type APIResponse struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}

func Success(data interface{}) APIResponse {
	return APIResponse{Code: 0, Message: "success", Data: data}
}

func Error(code int, message string) APIResponse {
	return APIResponse{Code: code, Message: message}
}

func PageData(items interface{}, total int64, page, pageSize int) map[string]interface{} {
	return map[string]interface{}{
		"items":    items,
		"total":    total,
		"page":     page,
		"pageSize": pageSize,
	}
}
