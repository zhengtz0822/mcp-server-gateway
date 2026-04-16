package repository

import (
	"time"

	"github.com/mcp-server-gateway/backend/internal/model"
	"gorm.io/gorm"
)

type SKKeyRepository interface {
	Create(skKey *model.SKKey) error
	GetByID(id string) (*model.SKKey, error)
	GetByKey(key string) (*model.SKKey, error)
	List(offset, limit int) ([]model.SKKey, int64, error)
	Update(skKey *model.SKKey) error
	Delete(id string) error
	ValidateKey(key string) (*model.SKKey, error)
}

type skKeyRepository struct {
	db *gorm.DB
}

func NewSKKeyRepository(db *gorm.DB) SKKeyRepository {
	return &skKeyRepository{db: db}
}

func (r *skKeyRepository) Create(skKey *model.SKKey) error {
	return r.db.Create(skKey).Error
}

func (r *skKeyRepository) GetByID(id string) (*model.SKKey, error) {
	var skKey model.SKKey
	if err := r.db.Where("id = ?", id).First(&skKey).Error; err != nil {
		return nil, err
	}
	return &skKey, nil
}

func (r *skKeyRepository) GetByKey(key string) (*model.SKKey, error) {
	var skKey model.SKKey
	if err := r.db.Where("key = ?", key).First(&skKey).Error; err != nil {
		return nil, err
	}
	return &skKey, nil
}

func (r *skKeyRepository) List(offset, limit int) ([]model.SKKey, int64, error) {
	var keys []model.SKKey
	var total int64

	r.db.Model(&model.SKKey{}).Count(&total)
	if err := r.db.Offset(offset).Limit(limit).Order("created_at DESC").Find(&keys).Error; err != nil {
		return nil, 0, err
	}
	return keys, total, nil
}

func (r *skKeyRepository) Update(skKey *model.SKKey) error {
	return r.db.Save(skKey).Error
}

func (r *skKeyRepository) Delete(id string) error {
	return r.db.Where("id = ?", id).Delete(&model.SKKey{}).Error
}

func (r *skKeyRepository) ValidateKey(key string) (*model.SKKey, error) {
	skKey, err := r.GetByKey(key)
	if err != nil {
		return nil, err
	}
	if skKey.Status != 1 {
		return nil, gorm.ErrRecordNotFound
	}
	if skKey.ExpiresAt != nil && skKey.ExpiresAt.Before(time.Now()) {
		return nil, gorm.ErrRecordNotFound
	}
	return skKey, nil
}
