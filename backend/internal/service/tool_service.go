package service

import (
	"github.com/mcp-server-gateway/backend/internal/cache"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"
)

type ToolService struct {
	repo    repository.ToolRepository
	appRepo repository.AppRepository
	cache   *cache.ConfigCache
}

func NewToolService(repo repository.ToolRepository, appRepo repository.AppRepository, cache *cache.ConfigCache) *ToolService {
	return &ToolService{repo: repo, appRepo: appRepo, cache: cache}
}

func (s *ToolService) Create(tool *model.Tool) error {
	if err := s.repo.Create(tool); err != nil {
		return err
	}
	// Load app info for cache
	app, err := s.appRepo.GetByID(tool.AppID)
	if err == nil {
		tool.App = *app
	}
	s.cache.RefreshTool(tool)
	return nil
}

func (s *ToolService) GetByID(id string) (*model.Tool, error) {
	return s.repo.GetByID(id)
}

func (s *ToolService) List(page, pageSize int, appID string) ([]model.Tool, int64, error) {
	offset := (page - 1) * pageSize
	return s.repo.List(offset, pageSize, appID)
}

func (s *ToolService) Update(tool *model.Tool) error {
	if err := s.repo.Update(tool); err != nil {
		return err
	}
	// Load app info for cache
	app, err := s.appRepo.GetByID(tool.AppID)
	if err == nil {
		tool.App = *app
	}
	s.cache.RefreshTool(tool)
	return nil
}

func (s *ToolService) Delete(id string) error {
	if err := s.repo.Delete(id); err != nil {
		return err
	}
	s.cache.RemoveTool(id)
	return nil
}
