package repository

import (
	"time"

	"github.com/mcp-server-gateway/backend/internal/model"
	"gorm.io/gorm"
)

type CallLogRepository interface {
	Create(log *model.CallLog) error
	List(offset, limit int, filter CallLogFilter) ([]model.CallLog, int64, error)
	GetByTraceID(traceID string) (*model.CallLog, error)
}

type CallLogFilter struct {
	SKKeyID   string
	ToolID    string
	StartTime *time.Time
	EndTime   *time.Time
}

type callLogRepository struct {
	db *gorm.DB
}

func NewCallLogRepository(db *gorm.DB) CallLogRepository {
	return &callLogRepository{db: db}
}

func (r *callLogRepository) Create(log *model.CallLog) error {
	return r.db.Create(log).Error
}

func (r *callLogRepository) List(offset, limit int, filter CallLogFilter) ([]model.CallLog, int64, error) {
	var logs []model.CallLog
	var total int64

	query := r.db.Model(&model.CallLog{})
	if filter.SKKeyID != "" {
		query = query.Where("sk_key_id = ?", filter.SKKeyID)
	}
	if filter.ToolID != "" {
		query = query.Where("tool_id = ?", filter.ToolID)
	}
	if filter.StartTime != nil {
		query = query.Where("created_at >= ?", filter.StartTime)
	}
	if filter.EndTime != nil {
		query = query.Where("created_at <= ?", filter.EndTime)
	}

	query.Count(&total)
	if err := query.Offset(offset).Limit(limit).Order("created_at DESC").Preload("Tool").Preload("SKKey").Find(&logs).Error; err != nil {
		return nil, 0, err
	}
	return logs, total, nil
}

func (r *callLogRepository) GetByTraceID(traceID string) (*model.CallLog, error) {
	var log model.CallLog
	if err := r.db.Where("trace_id = ?", traceID).Preload("Tool").Preload("SKKey").First(&log).Error; err != nil {
		return nil, err
	}
	return &log, nil
}
