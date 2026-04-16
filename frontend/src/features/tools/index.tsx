import { useState } from 'react'
import { Plus, Trash2, Play } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import { useTools, useCreateTool, useDeleteTool, useTestTool } from '@/hooks/use-tools'
import { useApps } from '@/hooks/use-apps'

export function Tools() {
  const [page, setPage] = useState(1)
  const [appIdFilter, setAppIdFilter] = useState<string>('')
  const { data, isLoading } = useTools(page, 20, appIdFilter || undefined)
  const { data: appsData } = useApps(1, 100)
  const createTool = useCreateTool()
  const deleteTool = useDeleteTool()
  const testTool = useTestTool()

  const [createOpen, setCreateOpen] = useState(false)
  const [testOpen, setTestOpen] = useState(false)
  const [testToolId, setTestToolId] = useState('')
  const [testToolName, setTestToolName] = useState('')
  const [testArgs, setTestArgs] = useState('{}')
  const [testResult, setTestResult] = useState<string | null>(null)

  const [form, setForm] = useState({
    app_id: '',
    name: '',
    display_name: '',
    description: '',
    method: 'GET',
    path: '',
    response_mode: 'full',
    response_path: '',
    timeout: 30,
    retry_count: 0,
  })
  const [inputSchema, setInputSchema] = useState('{"type":"object","properties":{}}')
  const [headers, setHeaders] = useState('{}')
  const [queryParams, setQueryParams] = useState('{}')
  const [bodyTemplate, setBodyTemplate] = useState('{}')

  const handleCreate = async () => {
    try {
      await createTool.mutateAsync({
        ...form,
        input_schema: JSON.parse(inputSchema),
        headers: JSON.parse(headers),
        query_params: JSON.parse(queryParams),
        body_template: JSON.parse(bodyTemplate),
        status: 1,
      } as any)
      toast.success('工具创建成功')
      setCreateOpen(false)
      resetForm()
    } catch (e) {
      toast.error('创建失败: ' + (e as Error).message)
    }
  }

  const resetForm = () => {
    setForm({ app_id: '', name: '', display_name: '', description: '', method: 'GET', path: '', response_mode: 'full', response_path: '', timeout: 30, retry_count: 0 })
    setInputSchema('{"type":"object","properties":{}}')
    setHeaders('{}')
    setQueryParams('{}')
    setBodyTemplate('{}')
  }

  const handleTest = async () => {
    try {
      const args = JSON.parse(testArgs)
      const result = await testTool.mutateAsync({ id: testToolId, args })
      setTestResult(JSON.stringify(result.data.data, null, 2))
    } catch (e) {
      setTestResult('错误: ' + (e as Error).message)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteTool.mutateAsync(id)
      toast.success('工具已删除')
    } catch {
      toast.error('删除工具失败')
    }
  }

  const openTestDialog = (tool: any) => {
    setTestToolId(tool.id)
    setTestToolName(tool.display_name || tool.name)
    setTestArgs(tool.input_schema ? generateSampleArgs(tool.input_schema) : '{}')
    setTestResult(null)
    setTestOpen(true)
  }

  const generateSampleArgs = (schema: any): string => {
    const args: Record<string, string> = {}
    if (schema?.properties) {
      for (const [key, val] of Object.entries(schema.properties)) {
        const prop = val as any
        if (prop.type === 'string') args[key] = ''
        else if (prop.type === 'number' || prop.type === 'integer') args[key] = '0'
        else if (prop.type === 'boolean') args[key] = 'false'
      }
    }
    return JSON.stringify(args, null, 2)
  }

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1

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
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>工具管理</h1>
            <p className='text-muted-foreground'>
              配置代理 HTTP API 的 MCP 工具。
            </p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                新建工具
              </Button>
            </DialogTrigger>
            <DialogContent className='max-w-2xl max-h-[80vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>创建工具</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue='basic'>
                <TabsList className='grid w-full grid-cols-4'>
                  <TabsTrigger value='basic'>基本信息</TabsTrigger>
                  <TabsTrigger value='params'>参数配置</TabsTrigger>
                  <TabsTrigger value='request'>请求配置</TabsTrigger>
                  <TabsTrigger value='advanced'>高级配置</TabsTrigger>
                </TabsList>
                <TabsContent value='basic' className='space-y-4 mt-4'>
                  <div>
                    <Label>所属应用</Label>
                    <Select value={form.app_id} onValueChange={(v) => setForm({ ...form, app_id: v })}>
                      <SelectTrigger><SelectValue placeholder='选择应用' /></SelectTrigger>
                      <SelectContent>
                        {appsData?.items.map((app) => (
                          <SelectItem key={app.id} value={app.id}>{app.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>名称（标识符）</Label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder='get_user' />
                  </div>
                  <div>
                    <Label>显示名称</Label>
                    <Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder='获取用户' />
                  </div>
                  <div>
                    <Label>描述</Label>
                    <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder='获取用户信息' />
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <Label>请求方法</Label>
                      <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {['GET','POST','PUT','DELETE','PATCH'].map(m => (
                            <SelectItem key={m} value={m}>{m}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>路径</Label>
                      <Input value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} placeholder='/users/{{user_id}}' />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value='params' className='space-y-4 mt-4'>
                  <div>
                    <Label>输入参数 Schema（JSON）</Label>
                    <Textarea value={inputSchema} onChange={(e) => setInputSchema(e.target.value)} className='font-mono text-sm min-h-[200px]' />
                    <p className='text-xs text-muted-foreground mt-1'>JSON Schema 格式，用于定义工具参数。</p>
                  </div>
                </TabsContent>
                <TabsContent value='request' className='space-y-4 mt-4'>
                  <div>
                    <Label>请求头（JSON）</Label>
                    <Textarea value={headers} onChange={(e) => setHeaders(e.target.value)} className='font-mono text-sm min-h-[100px]' />
                  </div>
                  <div>
                    <Label>查询参数（JSON）</Label>
                    <Textarea value={queryParams} onChange={(e) => setQueryParams(e.target.value)} className='font-mono text-sm min-h-[100px]' />
                  </div>
                  <div>
                    <Label>请求体模板（JSON）</Label>
                    <Textarea value={bodyTemplate} onChange={(e) => setBodyTemplate(e.target.value)} className='font-mono text-sm min-h-[100px]' />
                    <p className='text-xs text-muted-foreground mt-1'>使用 &#123;&#123;变量名&#125;&#125; 语法插入模板变量。</p>
                  </div>
                </TabsContent>
                <TabsContent value='advanced' className='space-y-4 mt-4'>
                  <div>
                    <Label>响应模式</Label>
                    <Select value={form.response_mode} onValueChange={(v) => setForm({ ...form, response_mode: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value='full'>完整响应</SelectItem>
                        <SelectItem value='path'>提取路径</SelectItem>
                        <SelectItem value='text'>原始文本</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {form.response_mode === 'path' && (
                    <div>
                      <Label>响应路径</Label>
                      <Input value={form.response_path} onChange={(e) => setForm({ ...form, response_path: e.target.value })} placeholder='data.results' />
                    </div>
                  )}
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <Label>超时时间（秒）</Label>
                      <Input type='number' value={form.timeout} onChange={(e) => setForm({ ...form, timeout: parseInt(e.target.value) || 30 })} />
                    </div>
                    <div>
                      <Label>重试次数</Label>
                      <Input type='number' value={form.retry_count} onChange={(e) => setForm({ ...form, retry_count: parseInt(e.target.value) || 0 })} />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <Button onClick={handleCreate} className='w-full mt-4'>创建工具</Button>
            </DialogContent>
          </Dialog>
        </div>

        <div className='mt-4 flex gap-2'>
          <Select value={appIdFilter} onValueChange={setAppIdFilter}>
            <SelectTrigger className='w-[200px]'>
              <SelectValue placeholder='按应用筛选' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>全部应用</SelectItem>
              {appsData?.items.map((app) => (
                <SelectItem key={app.id} value={app.id}>{app.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className='mt-4 rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>应用</TableHead>
                <TableHead>方法</TableHead>
                <TableHead>路径</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className='w-[100px]'>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center'>加载中...</TableCell>
                </TableRow>
              ) : !data?.items.length ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center text-muted-foreground'>
                    暂无工具，点击新建开始创建。
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((tool) => (
                  <TableRow key={tool.id}>
                    <TableCell>
                      <div>
                        <span className='font-medium'>{tool.display_name || tool.name}</span>
                        {tool.display_name && (
                          <span className='ml-2 text-xs text-muted-foreground'>({tool.name})</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className='text-muted-foreground'>{tool.app?.name || tool.app_id}</TableCell>
                    <TableCell><Badge variant='outline'>{tool.method}</Badge></TableCell>
                    <TableCell className='font-mono text-sm'>{tool.path}</TableCell>
                    <TableCell>
                      <Badge variant={tool.status === 1 ? 'default' : 'secondary'}>
                        {tool.status === 1 ? '启用' : '禁用'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className='flex gap-1'>
                        <Button variant='ghost' size='icon' onClick={() => openTestDialog(tool)}>
                          <Play className='h-4 w-4' />
                        </Button>
                        <Button variant='ghost' size='icon' onClick={() => handleDelete(tool.id)}>
                          <Trash2 className='h-4 w-4 text-destructive' />
                        </Button>
                      </div>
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

        {/* 测试对话框 */}
        <Dialog open={testOpen} onOpenChange={setTestOpen}>
          <DialogContent className='max-w-2xl'>
            <DialogHeader>
              <DialogTitle>测试: {testToolName}</DialogTitle>
            </DialogHeader>
            <div className='space-y-4'>
              <div>
                <Label>参数（JSON）</Label>
                <Textarea value={testArgs} onChange={(e) => setTestArgs(e.target.value)} className='font-mono text-sm min-h-[150px]' />
              </div>
              <Button onClick={handleTest} disabled={testTool.isPending}>
                {testTool.isPending ? '执行中...' : '执行'}
              </Button>
              {testResult && (
                <div>
                  <Label>结果</Label>
                  <pre className='bg-muted p-4 rounded-md text-sm overflow-auto max-h-[300px] whitespace-pre-wrap break-all'>{testResult}</pre>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
