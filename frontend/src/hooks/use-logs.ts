import { useQuery } from '@tanstack/react-query'
import { logsApi, type LogFilter } from '@/lib/api/logs'

export function useCallLogs(page = 1, pageSize = 20, filter?: LogFilter) {
  return useQuery({
    queryKey: ['logs', page, pageSize, filter],
    queryFn: async () => {
      const { data } = await logsApi.list(page, pageSize, filter)
      return data.data
    },
  })
}