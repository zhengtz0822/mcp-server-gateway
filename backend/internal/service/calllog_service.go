package service

import (
	"time"

	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"
)

type CallLogService struct {
	repo repository.CallLogRepository
}

func NewCallLogService(repo repository.CallLogRepository) *CallLogService {
	return &CallLogService{repo: repo}
}

func (s *CallLogService) List(page, pageSize int, filter repository.CallLogFilter) ([]model.CallLog, int64, error) {
	offset := (page - 1) * pageSize
	return s.repo.List(offset, pageSize, filter)
}

func (s *CallLogService) GetByTraceID(traceID string) (*model.CallLog, error) {
	return s.repo.GetByTraceID(traceID)
}

// ParseTimePtr is a helper to parse optional time strings.
func ParseTimePtr(s string) *time.Time {
	if s == "" {
		return nil
	}
	t, err := time.Parse(time.RFC3339, s)
	if err != nil {
		return nil
	}
	return &t
}
