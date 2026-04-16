package model

import (
	"time"

	"gorm.io/datatypes"
)

type App struct {
	ID          string         `gorm:"primaryKey;type:uuid;default:gen_random_uuid()" json:"id"`
	Name        string         `gorm:"uniqueIndex;size:100;not null" json:"name"`
	BaseURL     string         `gorm:"size:500;not null" json:"base_url"`
	AuthType    string         `gorm:"size:20;not null;default:'none'" json:"auth_type"` // none, api_key, bearer, basic, oauth2
	AuthConfig  datatypes.JSON `gorm:"type:jsonb" json:"auth_config"`
	Description string         `gorm:"size:500" json:"description"`
	Status      int8           `gorm:"not null;default:1" json:"status"` // 1=active, 0=disabled
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	Tools       []Tool         `gorm:"foreignKey:AppID" json:"tools,omitempty"`
}

func (App) TableName() string { return "apps" }
