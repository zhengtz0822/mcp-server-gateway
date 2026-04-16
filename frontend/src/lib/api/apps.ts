import { apiClient } from './client'
import type { App, APIResponse, PageData } from './types'

export const appsApi = {
  list: (page = 1, pageSize = 20) =>
    apiClient.get<APIResponse<PageData<App>>>('/apps', { params: { page, pageSize } }),

  get: (id: string) =>
    apiClient.get<APIResponse<App>>(`/apps/${id}`),

  create: (data: Partial<App>) =>
    apiClient.post<APIResponse<App>>('/apps', data),

  update: (id: string, data: Partial<App>) =>
    apiClient.put<APIResponse<App>>(`/apps/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/apps/${id}`),
}
