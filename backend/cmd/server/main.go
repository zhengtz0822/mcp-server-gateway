package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/mcp-server-gateway/backend/internal/cache"
	"github.com/mcp-server-gateway/backend/internal/config"
	"github.com/mcp-server-gateway/backend/internal/executor"
	"github.com/mcp-server-gateway/backend/internal/handler"
	mcpserver "github.com/mcp-server-gateway/backend/internal/mcp"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"
	"github.com/mcp-server-gateway/backend/internal/service"
	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
)

func main() {
	// Load config
	cfg, err := config.Load("")
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Setup logger
	logger := setupLogger(cfg.Log)
	defer logger.Sync()

	// Connect to database
	db, err := repository.NewDB(&cfg.Database)
	if err != nil {
		logger.Fatal("Failed to connect database", zap.Error(err))
	}
	logger.Info("Database connected")

	// Run migrations
	if err := model.AutoMigrate(db); err != nil {
		logger.Fatal("Failed to run migrations", zap.Error(err))
	}
	logger.Info("Database migrations completed")

	// Initialize repositories
	appRepo := repository.NewAppRepository(db)
	toolRepo := repository.NewToolRepository(db)
	skKeyRepo := repository.NewSKKeyRepository(db)
	callLogRepo := repository.NewCallLogRepository(db)

	// Initialize cache
	configCache := cache.NewConfigCache()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	configCache.Start(ctx)

	// Load all data into cache
	if err := configCache.LoadAll(appRepo, toolRepo); err != nil {
		logger.Fatal("Failed to load cache", zap.Error(err))
	}
	logger.Info("Cache loaded")

	// Initialize executor
	exec := executor.NewToolExecutor(configCache)

	// Initialize MCP server manager
	mcpManager := mcpserver.NewMCPServerManager(
		&cfg.MCP,
		configCache,
		exec,
		skKeyRepo,
		callLogRepo,
		logger,
	)

	// Initial tool registration
	mcpManager.RefreshTools()

	// Start watching cache events for hot-reload
	go mcpManager.WatchCacheEvents(ctx)

	// Initialize services
	appSvc := service.NewAppService(appRepo, configCache)
	toolSvc := service.NewToolService(toolRepo, appRepo, configCache)
	skKeySvc := service.NewSKKeyService(skKeyRepo)
	callLogSvc := service.NewCallLogService(callLogRepo)

	// Setup router
	router := handler.SetupRouter(appSvc, toolSvc, skKeySvc, callLogSvc, mcpManager, exec, logger)

	// Start HTTP server
	srv := &http.Server{
		Addr:    fmt.Sprintf(":%d", cfg.Server.Port),
		Handler: router,
	}

	go func() {
		logger.Info("Server starting", zap.Int("port", cfg.Server.Port))
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal("Server failed", zap.Error(err))
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	logger.Info("Shutting down server...")
	shutdownCtx, shutdownCancel := context.WithCancel(context.Background())
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Fatal("Server forced shutdown", zap.Error(err))
	}

	logger.Info("Server exited")
}

func setupLogger(cfg config.LogConfig) *zap.Logger {
	var level zapcore.Level
	switch cfg.Level {
	case "debug":
		level = zapcore.DebugLevel
	case "info":
		level = zapcore.InfoLevel
	case "warn":
		level = zapcore.WarnLevel
	case "error":
		level = zapcore.ErrorLevel
	default:
		level = zapcore.InfoLevel
	}

	var zapCfg zap.Config
	if cfg.Format == "console" {
		zapCfg = zap.NewDevelopmentConfig()
	} else {
		zapCfg = zap.NewProductionConfig()
	}
	zapCfg.Level = zap.NewAtomicLevelAt(level)

	logger, err := zapCfg.Build()
	if err != nil {
		log.Fatalf("Failed to create logger: %v", err)
	}
	return logger
}