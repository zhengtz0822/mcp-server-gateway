import { apiClient } from './client'
import type { Tool, APIResponse, PageData, ExecuteResult } from './types'

export const toolsApi = {
  list: (page = 1, pageSize = 20, app_id?: string) =>
    apiClient.get<APIResponse<PageData<Tool>>>('/tools', { params: { page, pageSize, app_id } }),

  get: (id: string) =>
    apiClient.get<APIResponse<Tool>>(`/tools/${id}`),

  create: (data: Partial<Tool>) =>
    apiClient.post<APIResponse<Tool>>('/tools', data),

  update: (id: string, data: Partial<Tool>) =>
    apiClient.put<APIResponse<Tool>>(`/tools/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/tools/${id}`),

  test: (id: string, args: Record<string, unknown>) =>
    apiClient.post<APIResponse<ExecuteResult>>(`/tools/${id}/test`, { args }),
}
