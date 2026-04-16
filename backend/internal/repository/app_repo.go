package repository

import (
	"github.com/mcp-server-gateway/backend/internal/model"
	"gorm.io/gorm"
)

type AppRepository interface {
	Create(app *model.App) error
	GetByID(id string) (*model.App, error)
	GetByName(name string) (*model.App, error)
	List(offset, limit int) ([]model.App, int64, error)
	Update(app *model.App) error
	Delete(id string) error
}

type appRepository struct {
	db *gorm.DB
}

func NewAppRepository(db *gorm.DB) AppRepository {
	return &appRepository{db: db}
}

func (r *appRepository) Create(app *model.App) error {
	return r.db.Create(app).Error
}

func (r *appRepository) GetByID(id string) (*model.App, error) {
	var app model.App
	if err := r.db.Where("id = ?", id).First(&app).Error; err != nil {
		return nil, err
	}
	return &app, nil
}

func (r *appRepository) GetByName(name string) (*model.App, error) {
	var app model.App
	if err := r.db.Where("name = ?", name).First(&app).Error; err != nil {
		return nil, err
	}
	return &app, nil
}

func (r *appRepository) List(offset, limit int) ([]model.App, int64, error) {
	var apps []model.App
	var total int64

	r.db.Model(&model.App{}).Count(&total)
	if err := r.db.Offset(offset).Limit(limit).Order("created_at DESC").Find(&apps).Error; err != nil {
		return nil, 0, err
	}
	return apps, total, nil
}

func (r *appRepository) Update(app *model.App) error {
	return r.db.Save(app).Error
}

func (r *appRepository) Delete(id string) error {
	return r.db.Where("id = ?", id).Delete(&model.App{}).Error
}
