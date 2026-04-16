package service

import (
	"github.com/mcp-server-gateway/backend/internal/cache"
	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"
)

type AppService struct {
	repo  repository.AppRepository
	cache *cache.ConfigCache
}

func NewAppService(repo repository.AppRepository, cache *cache.ConfigCache) *AppService {
	return &AppService{repo: repo, cache: cache}
}

func (s *AppService) Create(app *model.App) error {
	if err := s.repo.Create(app); err != nil {
		return err
	}
	s.cache.RefreshApp(app)
	return nil
}

func (s *AppService) GetByID(id string) (*model.App, error) {
	return s.repo.GetByID(id)
}

func (s *AppService) List(page, pageSize int) ([]model.App, int64, error) {
	offset := (page - 1) * pageSize
	return s.repo.List(offset, pageSize)
}

func (s *AppService) Update(app *model.App) error {
	if err := s.repo.Update(app); err != nil {
		return err
	}
	s.cache.RefreshApp(app)
	return nil
}

func (s *AppService) Delete(id string) error {
	if err := s.repo.Delete(id); err != nil {
		return err
	}
	s.cache.RemoveApp(id)
	return nil
}
