import { apiClient } from './client'
import type { SKKey, APIResponse, PageData } from './types'

export const keysApi = {
  list: (page = 1, pageSize = 20) =>
    apiClient.get<APIResponse<PageData<SKKey>>>('/keys', { params: { page, pageSize } }),

  get: (id: string) =>
    apiClient.get<APIResponse<SKKey>>(`/keys/${id}`),

  create: (data: Partial<SKKey>) =>
    apiClient.post<APIResponse<SKKey>>('/keys', data),

  update: (id: string, data: Partial<SKKey>) =>
    apiClient.put<APIResponse<SKKey>>(`/keys/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/keys/${id}`),
}
