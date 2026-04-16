package cache

import (
	"context"
	"sync"

	"github.com/mcp-server-gateway/backend/internal/model"
	"github.com/mcp-server-gateway/backend/internal/repository"
)

type EventType string

const (
	EventAppCreated  EventType = "app_created"
	EventAppUpdated  EventType = "app_updated"
	EventAppDeleted  EventType = "app_deleted"
	EventToolCreated EventType = "tool_created"
	EventToolUpdated EventType = "tool_updated"
	EventToolDeleted EventType = "tool_deleted"
)

type CacheEvent struct {
	Type    EventType
	ID      string
	Payload interface{}
}

type ConfigCache struct {
	mu      sync.RWMutex
	apps    map[string]*model.App   // id -> app
	tools   map[string]*model.Tool  // id -> tool
	toolMap map[string]*model.Tool  // "app_name__tool_name" -> tool

	events chan CacheEvent
}

func NewConfigCache() *ConfigCache {
	return &ConfigCache{
		apps:    make(map[string]*model.App),
		tools:   make(map[string]*model.Tool),
		toolMap: make(map[string]*model.Tool),
		events:  make(chan CacheEvent, 100),
	}
}

func (c *ConfigCache) LoadAll(appRepo repository.AppRepository, toolRepo repository.ToolRepository) error {
	apps, _, err := appRepo.List(0, 10000)
	if err != nil {
		return err
	}

	c.mu.Lock()
	for i := range apps {
		app := apps[i]
		c.apps[app.ID] = &app
	}
	c.mu.Unlock()

	tools, err := toolRepo.ListActive()
	if err != nil {
		return err
	}

	c.mu.Lock()
	for i := range tools {
		tool := tools[i]
		c.tools[tool.ID] = &tool
		if tool.App.ID != "" {
			key := tool.App.Name + "__" + tool.Name
			c.toolMap[key] = &tool
		}
	}
	c.mu.Unlock()

	return nil
}

func (c *ConfigCache) RefreshApp(app *model.App) {
	c.mu.Lock()
	c.apps[app.ID] = app
	c.mu.Unlock()

	c.events <- CacheEvent{Type: EventAppUpdated, ID: app.ID, Payload: app}
}

func (c *ConfigCache) RemoveApp(id string) {
	c.mu.Lock()
	delete(c.apps, id)
	c.mu.Unlock()

	c.events <- CacheEvent{Type: EventAppDeleted, ID: id}
}

func (c *ConfigCache) RefreshTool(tool *model.Tool) {
	c.mu.Lock()
	c.tools[tool.ID] = tool
	// Build tool map key - need app name
	if tool.App.ID != "" {
		key := tool.App.Name + "__" + tool.Name
		c.toolMap[key] = tool
	}
	c.mu.Unlock()

	c.events <- CacheEvent{Type: EventToolUpdated, ID: tool.ID, Payload: tool}
}

func (c *ConfigCache) RemoveTool(id string) {
	c.mu.Lock()
	// Remove from toolMap
	if tool, ok := c.tools[id]; ok && tool.App.ID != "" {
		key := tool.App.Name + "__" + tool.Name
		delete(c.toolMap, key)
	}
	delete(c.tools, id)
	c.mu.Unlock()

	c.events <- CacheEvent{Type: EventToolDeleted, ID: id}
}

func (c *ConfigCache) GetApp(id string) *model.App {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.apps[id]
}

func (c *ConfigCache) GetAllApps() []*model.App {
	c.mu.RLock()
	defer c.mu.RUnlock()
	result := make([]*model.App, 0, len(c.apps))
	for _, app := range c.apps {
		result = append(result, app)
	}
	return result
}

func (c *ConfigCache) GetAllTools() []*model.Tool {
	c.mu.RLock()
	defer c.mu.RUnlock()
	result := make([]*model.Tool, 0, len(c.tools))
	for _, tool := range c.tools {
		if tool.Status == 1 {
			result = append(result, tool)
		}
	}
	return result
}

func (c *ConfigCache) GetToolByName(appName, toolName string) *model.Tool {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.toolMap[appName+"__"+toolName]
}

func (c *ConfigCache) Events() <-chan CacheEvent {
	return c.events
}

func (c *ConfigCache) Start(ctx context.Context) {
	go func() {
		<-ctx.Done()
		close(c.events)
	}()
}
