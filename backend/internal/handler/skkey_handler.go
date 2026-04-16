package handler

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/service"
	"github.com/mcp-server-gateway/backend/pkg/response"
)

type SKKeyHandler struct {
	svc *service.SKKeyService
}

func NewSKKeyHandler(svc *service.SKKeyService) *SKKeyHandler {
	return &SKKeyHandler{svc: svc}
}

func (h *SKKeyHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "20"))

	keys, total, err := h.svc.List(page, pageSize)
	if err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(response.PageData(keys, total, page, pageSize)))
}

func (h *SKKeyHandler) Get(c *gin.Context) {
	id := c.Param("id")
	key, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "key not found"))
		return
	}
	c.JSON(http.StatusOK, response.Success(key))
}

func (h *SKKeyHandler) Create(c *gin.Context) {
	var skKey model.SKKey
	if err := c.ShouldBindJSON(&skKey); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	if err := h.svc.Create(&skKey); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusCreated, response.Success(skKey))
}

func (h *SKKeyHandler) Update(c *gin.Context) {
	id := c.Param("id")
	skKey, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "key not found"))
		return
	}

	if err := c.ShouldBindJSON(skKey); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	if err := h.svc.Update(skKey); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(skKey))
}

func (h *SKKeyHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.svc.Delete(id); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}
	c.JSON(http.StatusOK, response.Success(nil))
}
