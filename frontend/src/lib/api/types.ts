export interface App {
  id: string
  name: string
  base_url: string
  auth_type: 'none' | 'api_key' | 'bearer' | 'basic' | 'oauth2'
  auth_config: Record<string, unknown>
  description: string
  status: number
  created_at: string
  updated_at: string
  tools?: Tool[]
}

export interface Tool {
  id: string
  app_id: string
  name: string
  display_name: string
  description: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  path: string
  headers: Record<string, string>
  query_params: Record<string, string>
  body_template: Record<string, unknown>
  input_schema: Record<string, unknown>
  response_mode: 'full' | 'path' | 'text'
  response_path: string
  timeout: number
  retry_count: number
  status: number
  created_at: string
  updated_at: string
  app?: App
}

export interface SKKey {
  id: string
  name: string
  key: string
  app_ids: string[]
  permissions: Record<string, unknown>
  status: number
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface CallLog {
  id: string
  sk_key_id: string
  tool_id: string
  trace_id: string
  request_params: Record<string, unknown>
  response_data: Record<string, unknown>
  status_code: number
  duration_ms: number
  error_message: string
  created_at: string
  sk_key?: SKKey
  tool?: Tool
}

export interface PageData<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface APIResponse<T> {
  code: number
  message: string
  data: T
}

export interface ExecuteResult {
  status_code: number
  body: string
  headers: Record<string, string>
  duration_ms: number
  error?: string
}
