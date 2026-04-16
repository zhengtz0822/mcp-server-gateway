package model

import (
	"time"

	"gorm.io/datatypes"
)

type Tool struct {
	ID            string         `gorm:"primaryKey;type:uuid;default:gen_random_uuid()" json:"id"`
	AppID         string         `gorm:"type:uuid;index;not null" json:"app_id"`
	Name          string         `gorm:"size:100;not null" json:"name"`
	DisplayName   string         `gorm:"size:200" json:"display_name"`
	Description   string         `gorm:"size:1000;not null" json:"description"`
	Method        string         `gorm:"size:10;not null;default:'GET'" json:"method"` // GET, POST, PUT, DELETE, PATCH
	Path          string         `gorm:"size:500;not null" json:"path"`
	Headers       datatypes.JSON `gorm:"type:jsonb" json:"headers"`
	QueryParams   datatypes.JSON `gorm:"type:jsonb" json:"query_params"`
	BodyTemplate  datatypes.JSON `gorm:"type:jsonb" json:"body_template"`
	InputSchema   datatypes.JSON `gorm:"type:jsonb;not null" json:"input_schema"`
	ResponseMode  string         `gorm:"size:20;not null;default:'full'" json:"response_mode"` // full, path, text
	ResponsePath  string         `gorm:"size:500" json:"response_path"`
	Timeout       int            `gorm:"default:30" json:"timeout"` // seconds
	RetryCount    int            `gorm:"default:0" json:"retry_count"`
	Status        int8           `gorm:"not null;default:1" json:"status"` // 1=active, 0=disabled
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	App           App            `gorm:"foreignKey:AppID" json:"app,omitempty"`
}

func (Tool) TableName() string { return "tools" }
