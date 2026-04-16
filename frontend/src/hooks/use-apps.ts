import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { appsApi } from '@/lib/api/apps'
import type { App } from '@/lib/api/types'

export function useApps(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['apps', page, pageSize],
    queryFn: async () => {
      const { data } = await appsApi.list(page, pageSize)
      return data.data
    },
  })
}

export function useApp(id: string) {
  return useQuery({
    queryKey: ['apps', id],
    queryFn: async () => {
      const { data } = await appsApi.get(id)
      return data.data
    },
    enabled: !!id,
  })
}

export function useCreateApp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<App>) => appsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] })
    },
  })
}

export function useUpdateApp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<App> }) =>
      appsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] })
    },
  })
}

export function useDeleteApp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => appsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] })
    },
  })
}