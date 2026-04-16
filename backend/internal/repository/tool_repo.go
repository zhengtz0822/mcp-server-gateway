package repository

import (
	"github.com/mcp-server-gateway/backend/internal/model"
	"gorm.io/gorm"
)

type ToolRepository interface {
	Create(tool *model.Tool) error
	GetByID(id string) (*model.Tool, error)
	GetByAppID(appID string) ([]model.Tool, error)
	GetByAppIDAndName(appID, name string) (*model.Tool, error)
	List(offset, limit int, appID string) ([]model.Tool, int64, error)
	ListActive() ([]model.Tool, error)
	Update(tool *model.Tool) error
	Delete(id string) error
}

type toolRepository struct {
	db *gorm.DB
}

func NewToolRepository(db *gorm.DB) ToolRepository {
	return &toolRepository{db: db}
}

func (r *toolRepository) Create(tool *model.Tool) error {
	return r.db.Create(tool).Error
}

func (r *toolRepository) GetByID(id string) (*model.Tool, error) {
	var tool model.Tool
	if err := r.db.Where("id = ?", id).First(&tool).Error; err != nil {
		return nil, err
	}
	return &tool, nil
}

func (r *toolRepository) GetByAppID(appID string) ([]model.Tool, error) {
	var tools []model.Tool
	if err := r.db.Where("app_id = ? AND status = 1", appID).Find(&tools).Error; err != nil {
		return nil, err
	}
	return tools, nil
}

func (r *toolRepository) GetByAppIDAndName(appID, name string) (*model.Tool, error) {
	var tool model.Tool
	if err := r.db.Where("app_id = ? AND name = ?", appID, name).First(&tool).Error; err != nil {
		return nil, err
	}
	return &tool, nil
}

func (r *toolRepository) List(offset, limit int, appID string) ([]model.Tool, int64, error) {
	var tools []model.Tool
	var total int64

	query := r.db.Model(&model.Tool{})
	if appID != "" {
		query = query.Where("app_id = ?", appID)
	}

	query.Count(&total)
	if err := query.Offset(offset).Limit(limit).Order("created_at DESC").Preload("App").Find(&tools).Error; err != nil {
		return nil, 0, err
	}
	return tools, total, nil
}

func (r *toolRepository) ListActive() ([]model.Tool, error) {
	var tools []model.Tool
	if err := r.db.Where("status = 1").Preload("App").Find(&tools).Error; err != nil {
		return nil, err
	}
	return tools, nil
}

func (r *toolRepository) Update(tool *model.Tool) error {
	return r.db.Save(tool).Error
}

func (r *toolRepository) Delete(id string) error {
	return r.db.Where("id = ?", id).Delete(&model.Tool{}).Error
}
