package handler

import (
	"github.com/gin-gonic/gin"
	"github.com/mcp-server-gateway/backend/internal/executor"
	mcpserver "github.com/mcp-server-gateway/backend/internal/mcp"
	"github.com/mcp-server-gateway/backend/internal/middleware"
	"github.com/mcp-server-gateway/backend/internal/service"
	"go.uber.org/zap"
)

func SetupRouter(
	appSvc *service.AppService,
	toolSvc *service.ToolService,
	skKeySvc *service.SKKeyService,
	callLogSvc *service.CallLogService,
	mcpManager *mcpserver.MCPServerManager,
	exec *executor.ToolExecutor,
	logger *zap.Logger,
) *gin.Engine {
	r := gin.New()
	r.Use(middleware.Recovery(logger))
	r.Use(middleware.Logger(logger))
	r.Use(middleware.CORS())

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Management API
	v1 := r.Group("/api/v1")
	{
		appHandler := NewAppHandler(appSvc)
		apps := v1.Group("/apps")
		{
			apps.GET("", appHandler.List)
			apps.POST("", appHandler.Create)
			apps.GET("/:id", appHandler.Get)
			apps.PUT("/:id", appHandler.Update)
			apps.DELETE("/:id", appHandler.Delete)
		}

		toolHandler := NewToolHandler(toolSvc, exec)
		tools := v1.Group("/tools")
		{
			tools.GET("", toolHandler.List)
			tools.POST("", toolHandler.Create)
			tools.GET("/:id", toolHandler.Get)
			tools.PUT("/:id", toolHandler.Update)
			tools.DELETE("/:id", toolHandler.Delete)
			tools.POST("/:id/test", toolHandler.Test)
		}

		skKeyHandler := NewSKKeyHandler(skKeySvc)
		keys := v1.Group("/keys")
		{
			keys.GET("", skKeyHandler.List)
			keys.POST("", skKeyHandler.Create)
			keys.GET("/:id", skKeyHandler.Get)
			keys.PUT("/:id", skKeyHandler.Update)
			keys.DELETE("/:id", skKeyHandler.Delete)
		}

		callLogHandler := NewCallLogHandler(callLogSvc)
		logs := v1.Group("/logs")
		{
			logs.GET("", callLogHandler.List)
		}
	}

	// MCP endpoints
	mcpManager.RegisterRoutes(r)

	return r
}
