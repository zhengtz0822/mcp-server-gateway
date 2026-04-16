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

export function SKKeys() {
  const [page] = useState(1)
  const [appIdFilter, setAppIdFilter] = useState<string>('')
  const { data, isLoading } = useTools(page, 20, appIdFilter || undefined)
  const { data: appsData } = useApps(1, 100)
  const createTool = useCreateTool()
  const deleteTool = useDeleteTool()
  const testTool = useTestTool()

  const [createOpen, setCreateOpen] = useState(false)
  const [testOpen, setTestOpen] = useState(false)
  const [testToolId, setTestToolId] = useState('')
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
  const [inputSchema, setInputSchema] = useState('{}')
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
      toast.success('Tool created')
      setCreateOpen(false)
    } catch (e) {
      toast.error('Failed: ' + (e as Error).message)
    }
  }

  const handleTest = async () => {
    try {
      const args = JSON.parse(testArgs)
      const result = await testTool.mutateAsync({ id: testToolId, args })
      setTestResult(JSON.stringify(result.data.data, null, 2))
    } catch (e) {
      setTestResult('Error: ' + (e as Error).message)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteTool.mutateAsync(id)
      toast.success('Tool deleted')
    } catch {
      toast.error('Failed to delete tool')
    }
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
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Tools</h1>
            <p className='text-muted-foreground'>
              Configure MCP tools that proxy HTTP APIs.
            </p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                New Tool
              </Button>
            </DialogTrigger>
            <DialogContent className='max-w-2xl max-h-[80vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Create Tool</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue='basic'>
                <TabsList className='grid w-full grid-cols-4'>
                  <TabsTrigger value='basic'>Basic</TabsTrigger>
                  <TabsTrigger value='params'>Params</TabsTrigger>
                  <TabsTrigger value='request'>Request</TabsTrigger>
                  <TabsTrigger value='advanced'>Advanced</TabsTrigger>
                </TabsList>
                <TabsContent value='basic' className='space-y-4 mt-4'>
                  <div>
                    <Label>Application</Label>
                    <Select value={form.app_id} onValueChange={(v) => setForm({ ...form, app_id: v })}>
                      <SelectTrigger><SelectValue placeholder='Select app' /></SelectTrigger>
                      <SelectContent>
                        {appsData?.items.map((app) => (
                          <SelectItem key={app.id} value={app.id}>{app.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Name</Label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder='get_user' />
                  </div>
                  <div>
                    <Label>Display Name</Label>
                    <Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder='Get User' />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder='Retrieve user information' />
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <Label>Method</Label>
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
                      <Label>Path</Label>
                      <Input value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} placeholder='/users/{{user_id}}' />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value='params' className='space-y-4 mt-4'>
                  <div>
                    <Label>Input Schema (JSON)</Label>
                    <Textarea value={inputSchema} onChange={(e) => setInputSchema(e.target.value)} className='font-mono text-sm min-h-[200px]' placeholder='{"type":"object","properties":{}}' />
                  </div>
                </TabsContent>
                <TabsContent value='request' className='space-y-4 mt-4'>
                  <div>
                    <Label>Headers (JSON)</Label>
                    <Textarea value={headers} onChange={(e) => setHeaders(e.target.value)} className='font-mono text-sm min-h-[100px]' />
                  </div>
                  <div>
                    <Label>Query Params (JSON)</Label>
                    <Textarea value={queryParams} onChange={(e) => setQueryParams(e.target.value)} className='font-mono text-sm min-h-[100px]' />
                  </div>
                  <div>
                    <Label>Body Template (JSON)</Label>
                    <Textarea value={bodyTemplate} onChange={(e) => setBodyTemplate(e.target.value)} className='font-mono text-sm min-h-[100px]' />
                  </div>
                </TabsContent>
                <TabsContent value='advanced' className='space-y-4 mt-4'>
                  <div>
                    <Label>Response Mode</Label>
                    <Select value={form.response_mode} onValueChange={(v) => setForm({ ...form, response_mode: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value='full'>Full Response</SelectItem>
                        <SelectItem value='path'>Extract Path</SelectItem>
                        <SelectItem value='text'>Raw Text</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {form.response_mode === 'path' && (
                    <div>
                      <Label>Response Path</Label>
                      <Input value={form.response_path} onChange={(e) => setForm({ ...form, response_path: e.target.value })} placeholder='data.results' />
                    </div>
                  )}
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <Label>Timeout (s)</Label>
                      <Input type='number' value={form.timeout} onChange={(e) => setForm({ ...form, timeout: parseInt(e.target.value) })} />
                    </div>
                    <div>
                      <Label>Retry Count</Label>
                      <Input type='number' value={form.retry_count} onChange={(e) => setForm({ ...form, retry_count: parseInt(e.target.value) })} />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <Button onClick={handleCreate} className='w-full mt-4'>Create Tool</Button>
            </DialogContent>
          </Dialog>
        </div>

        <div className='mt-4 flex gap-2'>
          <Select value={appIdFilter} onValueChange={setAppIdFilter}>
            <SelectTrigger className='w-[200px]'>
              <SelectValue placeholder='Filter by app' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Apps</SelectItem>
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
                <TableHead>Name</TableHead>
                <TableHead>App</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Path</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='w-[100px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center'>Loading...</TableCell>
                </TableRow>
              ) : (
                data?.items.map((tool) => (
                  <TableRow key={tool.id}>
                    <TableCell className='font-medium'>{tool.display_name || tool.name}</TableCell>
                    <TableCell className='text-muted-foreground'>{tool.app?.name || tool.app_id}</TableCell>
                    <TableCell><Badge variant='outline'>{tool.method}</Badge></TableCell>
                    <TableCell className='font-mono text-sm'>{tool.path}</TableCell>
                    <TableCell>
                      <Badge variant={tool.status === 1 ? 'default' : 'secondary'}>
                        {tool.status === 1 ? 'Active' : 'Disabled'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className='flex gap-1'>
                        <Button variant='ghost' size='icon' onClick={() => { setTestToolId(tool.id); setTestArgs('{}'); setTestResult(null); setTestOpen(true) }}>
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

        <Dialog open={testOpen} onOpenChange={setTestOpen}>
          <DialogContent className='max-w-2xl'>
            <DialogHeader>
              <DialogTitle>Test Tool</DialogTitle>
            </DialogHeader>
            <div className='space-y-4'>
              <div>
                <Label>Arguments (JSON)</Label>
                <Textarea value={testArgs} onChange={(e) => setTestArgs(e.target.value)} className='font-mono text-sm min-h-[150px]' />
              </div>
              <Button onClick={handleTest} disabled={testTool.isPending}>
                {testTool.isPending ? 'Running...' : 'Execute'}
              </Button>
              {testResult && (
                <div>
                  <Label>Result</Label>
                  <pre className='bg-muted p-4 rounded-md text-sm overflow-auto max-h-[300px]'>{testResult}</pre>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}