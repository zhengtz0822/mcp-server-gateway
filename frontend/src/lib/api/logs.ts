import { apiClient } from './client'
import type { CallLog, APIResponse, PageData } from './types'

export interface LogFilter {
  sk_key_id?: string
  tool_id?: string
  start_time?: string
  end_time?: string
}

export const logsApi = {
  list: (page = 1, pageSize = 20, filter?: LogFilter) =>
    apiClient.get<APIResponse<PageData<CallLog>>>('/logs', {
      params: { page, pageSize, ...filter },
    }),
}
