package model

import (
	"time"

	"gorm.io/datatypes"
)

type SKKey struct {
	ID          string         `gorm:"primaryKey;type:uuid;default:gen_random_uuid()" json:"id"`
	Name        string         `gorm:"size:100;not null" json:"name"`
	Key         string         `gorm:"uniqueIndex;size:128;not null" json:"key"`
	AppIDs      datatypes.JSON `gorm:"type:jsonb" json:"app_ids"`      // ["uuid1","uuid2"]
	Permissions datatypes.JSON `gorm:"type:jsonb" json:"permissions"`  // {"tools":["read","execute"]}
	Status      int8           `gorm:"not null;default:1" json:"status"` // 1=active, 0=disabled
	ExpiresAt   *time.Time     `json:"expires_at"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
}

func (SKKey) TableName() string { return "sk_keys" }
