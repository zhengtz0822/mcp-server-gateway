package handler

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/service"
	"github.com/mcp-server-gateway/backend/pkg/response"
)

type AppHandler struct {
	svc *service.AppService
}

func NewAppHandler(svc *service.AppService) *AppHandler {
	return &AppHandler{svc: svc}
}

func (h *AppHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "20"))

	apps, total, err := h.svc.List(page, pageSize)
	if err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(response.PageData(apps, total, page, pageSize)))
}

func (h *AppHandler) Get(c *gin.Context) {
	id := c.Param("id")
	app, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "app not found"))
		return
	}
	c.JSON(http.StatusOK, response.Success(app))
}

func (h *AppHandler) Create(c *gin.Context) {
	var app model.App
	if err := c.ShouldBindJSON(&app); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	if err := h.svc.Create(&app); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusCreated, response.Success(app))
}

func (h *AppHandler) Update(c *gin.Context) {
	id := c.Param("id")
	app, err := h.svc.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, response.Error(404, "app not found"))
		return
	}

	if err := c.ShouldBindJSON(app); err != nil {
		c.JSON(http.StatusBadRequest, response.Error(400, err.Error()))
		return
	}

	if err := h.svc.Update(app); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}

	c.JSON(http.StatusOK, response.Success(app))
}

func (h *AppHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.svc.Delete(id); err != nil {
		c.JSON(http.StatusInternalServerError, response.Error(500, err.Error()))
		return
	}
	c.JSON(http.StatusOK, response.Success(nil))
}
