import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toolsApi } from '@/lib/api/tools'
import type { Tool } from '@/lib/api/types'

export function useTools(page = 1, pageSize = 20, appId?: string) {
  return useQuery({
    queryKey: ['tools', page, pageSize, appId],
    queryFn: async () => {
      const { data } = await toolsApi.list(page, pageSize, appId)
      return data.data
    },
  })
}

export function useTool(id: string) {
  return useQuery({
    queryKey: ['tools', id],
    queryFn: async () => {
      const { data } = await toolsApi.get(id)
      return data.data
    },
    enabled: !!id,
  })
}

export function useCreateTool() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Tool>) => toolsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] })
    },
  })
}

export function useUpdateTool() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Tool> }) =>
      toolsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] })
    },
  })
}

export function useDeleteTool() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => toolsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools'] })
    },
  })
}

export function useTestTool() {
  return useMutation({
    mutationFn: ({ id, args }: { id: string; args: Record<string, unknown> }) =>
      toolsApi.test(id, args),
  })
}