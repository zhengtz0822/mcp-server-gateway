package handler

import (
	"context"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/mcp-server-gateway/backend/internal/executor"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/service"
	"github.com/mcp-server-gateway/backend/pkg/response"
)

type ToolHandler struct {
	svc      *service.ToolService
	executor *executor.ToolExecutor
}

func NewToolHandler(svc *service.ToolService, executor *executor.ToolExecutor) *ToolHandler {
	return &ToolHandler{svc: svc, executor: executor}
}

func (h *ToolHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "20"))
	appID := c.Query("app_id")

	tools, total, err := h.svc.List(page, pageSize, appID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(response.PageData(tools, total, page, pageSize)))
}

func (h *ToolHandler) Get(c *gin.Context) {
	id := c.Param("id")
	tool, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "tool not found"))
		return
	}
	c.JSON(http.StatusOK, response.Success(tool))
}

func (h *ToolHandler) Create(c *gin.Context) {
	var tool model.Tool
	if err := c.ShouldBindJSON(&tool); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	if err := h.svc.Create(&tool); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusCreated, response.Success(tool))
}

func (h *ToolHandler) Update(c *gin.Context) {
	id := c.Param("id")
	tool, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "tool not found"))
		return
	}

	if err := c.ShouldBindJSON(tool); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	if err := h.svc.Update(tool); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(tool))
}

func (h *ToolHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.svc.Delete(id); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}
	c.JSON(http.StatusOK, response.Success(nil))
}

type TestToolRequest struct {
	Args map[string]any `json:"args"`
}

func (h *ToolHandler) Test(c *gin.Context) {
	id := c.Param("id")
	tool, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "tool not found"))
		return
	}

	var req TestToolRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	result, err := h.executor.Execute(context.Background(), *tool, req.Args)
	if err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(result))
}
