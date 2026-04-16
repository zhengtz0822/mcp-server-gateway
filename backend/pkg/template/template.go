package template

import (
	"encoding/json"
	"regexp"
	"strings"
)

var templateVarRegex = regexp.MustCompile(`\{\{(\w+)\}\}`)

// Render replaces {{variable}} placeholders in a string with values from args.
func Render(tmpl string, args map[string]any) string {
	return templateVarRegex.ReplaceAllStringFunc(tmpl, func(match string) string {
		varName := strings.Trim(match, "{} ")
		if val, ok := args[varName]; ok {
			return toString(val)
		}
		return match // leave unresolved placeholders as-is
	})
}

// RenderJSON replaces {{variable}} placeholders in a JSON structure.
// Accepts datatypes.JSON ([]byte) as input.
func RenderJSON(tmplJSON []byte, args map[string]any) []byte {
	if len(tmplJSON) == 0 {
		return tmplJSON
	}

	var data interface{}
	if err := json.Unmarshal(tmplJSON, &data); err != nil {
		return tmplJSON
	}

	data = replaceInValue(data, args)

	result, err := json.Marshal(data)
	if err != nil {
		return tmplJSON
	}
	return result
}

func replaceInValue(v interface{}, args map[string]any) interface{} {
	switch val := v.(type) {
	case string:
		return Render(val, args)
	case map[string]interface{}:
		result := make(map[string]interface{}, len(val))
		for k, v := range val {
			result[k] = replaceInValue(v, args)
		}
		return result
	case []interface{}:
		result := make([]interface{}, len(val))
		for i, v := range val {
			result[i] = replaceInValue(v, args)
		}
		return result
	default:
		return v
	}
}

func toString(v interface{}) string {
	switch val := v.(type) {
	case string:
		return val
	case float64, int, int64, bool:
		b, _ := json.Marshal(val)
		return string(b)
	default:
		b, _ := json.Marshal(val)
		return string(b)
	}
}

// ExtractVarNames returns all variable names found in the template.
func ExtractVarNames(tmpl string) []string {
	matches := templateVarRegex.FindAllStringSubmatch(tmpl, -1)
	seen := make(map[string]bool)
	var names []string
	for _, m := range matches {
		name := m[1]
		if !seen[name] {
			seen[name] = true
			names = append(names, name)
		}
	}
	return names
}
