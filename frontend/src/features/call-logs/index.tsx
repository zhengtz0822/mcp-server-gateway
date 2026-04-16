import { useState } from 'react'
import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { useCallLogs } from '@/hooks/use-logs'
import { useTools } from '@/hooks/use-tools'
import { useSKKeys } from '@/hooks/use-keys'
import type { CallLog } from '@/lib/api/types'

export function CallLogs() {
  const [page, setPage] = useState(1)
  const [skKeyId, setSkKeyId] = useState<string>('')
  const [toolId, setToolId] = useState<string>('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')

  const { data, isLoading } = useCallLogs(page, 20, {
    sk_key_id: skKeyId || undefined,
    tool_id: toolId || undefined,
    start_time: startTime || undefined,
    end_time: endTime || undefined,
  })
  const { data: toolsData } = useTools(1, 100)
  const { data: keysData } = useSKKeys(1, 100)

  const [selectedLog, setSelectedLog] = useState<CallLog | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const openDetail = (log: CallLog) => {
    setSelectedLog(log)
    setDetailOpen(true)
  }

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1

  const statusColor = (code: number) => {
    if (code >= 200 && code < 300) return 'default'
    if (code >= 400 && code < 500) return 'secondary'
    return 'destructive'
  }

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center gap-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>调用日志</h1>
          <p className='text-muted-foreground'>
            监控工具执行历史，排查问题。
          </p>
        </div>

        <div className='mt-4 flex flex-wrap items-end gap-3'>
          <div>
            <Label className='text-xs'>SK 密钥</Label>
            <Select value={skKeyId} onValueChange={setSkKeyId}>
              <SelectTrigger className='w-[180px]'>
                <SelectValue placeholder='全部密钥' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>全部密钥</SelectItem>
                {keysData?.items.map((k) => (
                  <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className='text-xs'>工具</Label>
            <Select value={toolId} onValueChange={setToolId}>
              <SelectTrigger className='w-[180px]'>
                <SelectValue placeholder='全部工具' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>全部工具</SelectItem>
                {toolsData?.items.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.display_name || t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className='text-xs'>开始时间</Label>
            <Input
              type='datetime-local'
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className='w-[200px]'
            />
          </div>
          <div>
            <Label className='text-xs'>结束时间</Label>
            <Input
              type='datetime-local'
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className='w-[200px]'
            />
          </div>
        </div>

        <div className='mt-4 rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>追踪 ID</TableHead>
                <TableHead>工具</TableHead>
                <TableHead>SK 密钥</TableHead>
                <TableHead>状态码</TableHead>
                <TableHead>耗时</TableHead>
                <TableHead>时间</TableHead>
                <TableHead className='w-[80px]'>详情</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className='text-center'>加载中...</TableCell>
                </TableRow>
              ) : !data?.items.length ? (
                <TableRow>
                  <TableCell colSpan={7} className='text-center text-muted-foreground'>
                    暂无调用日志，执行工具后日志将显示在此处。
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <code className='text-xs bg-muted px-2 py-1 rounded'>
                        {log.trace_id.slice(0, 8)}...
                      </code>
                    </TableCell>
                    <TableCell className='font-medium'>
                      {log.tool?.display_name || log.tool?.name || log.tool_id.slice(0, 8)}
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {log.sk_key?.name || log.sk_key_id.slice(0, 8)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusColor(log.status_code)}>
                        {log.status_code}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {log.duration_ms}ms
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Button variant='ghost' size='icon' onClick={() => openDetail(log)}>
                        <Eye className='h-4 w-4' />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {data && data.total > data.pageSize && (
          <div className='mt-4 flex items-center justify-between'>
            <p className='text-sm text-muted-foreground'>
              显示 {((page - 1) * data.pageSize) + 1}-{Math.min(page * data.pageSize, data.total)} / 共 {data.total} 条
            </p>
            <div className='flex gap-2'>
              <Button variant='outline' size='sm' disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</Button>
              <Button variant='outline' size='sm' disabled={page >= totalPages} onClick={() => setPage(page + 1)}>下一页</Button>
            </div>
          </div>
        )}

        {/* 详情抽屉 */}
        <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
          <SheetContent className='w-[600px] sm:max-w-[600px] overflow-y-auto'>
            <SheetHeader>
              <SheetTitle>调用日志详情</SheetTitle>
            </SheetHeader>
            {selectedLog && (
              <div className='mt-4 space-y-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label className='text-xs text-muted-foreground'>追踪 ID</Label>
                    <p className='font-mono text-sm'>{selectedLog.trace_id}</p>
                  </div>
                  <div>
                    <Label className='text-xs text-muted-foreground'>状态码</Label>
                    <p>
                      <Badge variant={statusColor(selectedLog.status_code)}>
                        {selectedLog.status_code}
                      </Badge>
                    </p>
                  </div>
                  <div>
                    <Label className='text-xs text-muted-foreground'>工具</Label>
                    <p className='text-sm'>{selectedLog.tool?.display_name || selectedLog.tool_id}</p>
                  </div>
                  <div>
                    <Label className='text-xs text-muted-foreground'>SK 密钥</Label>
                    <p className='text-sm'>{selectedLog.sk_key?.name || selectedLog.sk_key_id}</p>
                  </div>
                  <div>
                    <Label className='text-xs text-muted-foreground'>耗时</Label>
                    <p className='text-sm'>{selectedLog.duration_ms}ms</p>
                  </div>
                  <div>
                    <Label className='text-xs text-muted-foreground'>时间</Label>
                    <p className='text-sm'>{new Date(selectedLog.created_at).toLocaleString()}</p>
                  </div>
                </div>

                {selectedLog.error_message && (
                  <div>
                    <Label className='text-xs text-muted-foreground'>错误信息</Label>
                    <pre className='bg-destructive/10 text-destructive p-3 rounded-md text-sm mt-1 whitespace-pre-wrap break-all'>
                      {selectedLog.error_message}
                    </pre>
                  </div>
                )}

                <div>
                  <Label className='text-xs text-muted-foreground'>请求参数</Label>
                  <pre className='bg-muted p-3 rounded-md text-sm mt-1 overflow-auto max-h-[250px] whitespace-pre-wrap break-all'>
                    {JSON.stringify(selectedLog.request_params, null, 2)}
                  </pre>
                </div>

                <div>
                  <Label className='text-xs text-muted-foreground'>响应数据</Label>
                  <pre className='bg-muted p-3 rounded-md text-sm mt-1 overflow-auto max-h-[250px] whitespace-pre-wrap break-all'>
                    {JSON.stringify(selectedLog.response_data, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </>
  )
}
