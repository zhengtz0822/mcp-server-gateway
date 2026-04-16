package service

import (
	"crypto/rand"
	"encoding/hex"

	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"
)

type SKKeyService struct {
	repo repository.SKKeyRepository
}

func NewSKKeyService(repo repository.SKKeyRepository) *SKKeyService {
	return &SKKeyService{repo: repo}
}

func (s *SKKeyService) Create(skKey *model.SKKey) error {
	skKey.Key = generateSKKey()
	return s.repo.Create(skKey)
}

func (s *SKKeyService) GetByID(id string) (*model.SKKey, error) {
	return s.repo.GetByID(id)
}

func (s *SKKeyService) List(page, pageSize int) ([]model.SKKey, int64, error) {
	offset := (page - 1) * pageSize
	return s.repo.List(offset, pageSize)
}

func (s *SKKeyService) Update(skKey *model.SKKey) error {
	return s.repo.Update(skKey)
}

func (s *SKKeyService) Delete(id string) error {
	return s.repo.Delete(id)
}

func (s *SKKeyService) ValidateKey(key string) (*model.SKKey, error) {
	return s.repo.ValidateKey(key)
}

func generateSKKey() string {
	bytes := make([]byte, 32)
	rand.Read(bytes)
	return "sk_" + hex.EncodeToString(bytes)
}
