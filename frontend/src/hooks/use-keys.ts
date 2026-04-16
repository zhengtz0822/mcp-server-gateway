import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { keysApi } from '@/lib/api/keys'
import type { SKKey } from '@/lib/api/types'

export function useSKKeys(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['keys', page, pageSize],
    queryFn: async () => {
      const { data } = await keysApi.list(page, pageSize)
      return data.data
    },
  })
}

export function useCreateSKKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<SKKey>) => keysApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] })
    },
  })
}

export function useUpdateSKKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SKKey> }) =>
      keysApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] })
    },
  })
}

export function useDeleteSKKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => keysApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] })
    },
  })
}