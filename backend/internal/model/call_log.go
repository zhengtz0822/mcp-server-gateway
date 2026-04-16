package model

import (
	"time"

	"gorm.io/datatypes"
)

type CallLog struct {
	ID            string         `gorm:"primaryKey;type:uuid;default:gen_random_uuid()" json:"id"`
	SKKeyID       string         `gorm:"type:uuid;index" json:"sk_key_id"`
	ToolID        string         `gorm:"type:uuid;index" json:"tool_id"`
	TraceID       string         `gorm:"size:64;index" json:"trace_id"`
	RequestParams datatypes.JSON `gorm:"type:jsonb" json:"request_params"`
	ResponseData  datatypes.JSON `gorm:"type:jsonb" json:"response_data"`
	StatusCode    int            `json:"status_code"`
	DurationMs    int            `json:"duration_ms"`
	ErrorMessage  string         `gorm:"size:1000" json:"error_message"`
	CreatedAt     time.Time      `gorm:"index" json:"created_at"`
	SKKey         SKKey          `gorm:"foreignKey:SKKeyID" json:"sk_key,omitempty"`
	Tool          Tool           `gorm:"foreignKey:ToolID" json:"tool,omitempty"`
}

func (CallLog) TableName() string { return "call_logs" }
