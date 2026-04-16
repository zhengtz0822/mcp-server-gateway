package model

import "gorm.io/gorm"

func AutoMigrate(db *gorm.DB) error {
	if err := db.AutoMigrate(
		&App{},
		&Tool{},
		&SKKey{},
		&CallLog{},
	); err != nil {
		return err
	}

	// Composite unique index: tool name is unique within an app
	db.Exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_tools_app_id_name ON tools(app_id, name) WHERE deleted_at IS NULL")

	return nil
}
