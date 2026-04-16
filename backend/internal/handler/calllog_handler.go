package handler

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/mcp-server-gateway/backend/internal/repository"
	"github.com/mcp-server-gateway/backend/internal/service"
	"github.com/mcp-server-gateway/backend/pkg/response"
)

type CallLogHandler struct {
	svc *service.CallLogService
}

func NewCallLogHandler(svc *service.CallLogService) *CallLogHandler {
	return &CallLogHandler{svc: svc}
}

func (h *CallLogHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "20"))

	filter := repository.CallLogFilter{
		SKKeyID:   c.Query("sk_key_id"),
		ToolID:    c.Query("tool_id"),
		StartTime: service.ParseTimePtr(c.Query("start_time")),
		EndTime:   service.ParseTimePtr(c.Query("end_time")),
	}

	logs, total, err := h.svc.List(page, pageSize, filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(response.PageData(logs, total, page, pageSize)))
}
