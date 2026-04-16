import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import { useApps, useCreateApp, useDeleteApp } from '@/hooks/use-apps'

export function Apps() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useApps(page)
  const createApp = useCreateApp()
  const deleteApp = useDeleteApp()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    base_url: '',
    auth_type: 'none',
    description: '',
  })

  const handleCreate = async () => {
    try {
      await createApp.mutateAsync({
        ...form,
        auth_config: {},
        status: 1,
      } as any)
      toast.success('应用创建成功')
      setOpen(false)
      setForm({ name: '', base_url: '', auth_type: 'none', description: '' })
    } catch {
      toast.error('应用创建失败')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteApp.mutateAsync(id)
      toast.success('应用已删除')
    } catch {
      toast.error('删除应用失败')
    }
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
            <h1 className='text-2xl font-bold tracking-tight'>应用管理</h1>
            <p className='text-muted-foreground'>
              管理 API 应用及其配置。
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                新建应用
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建应用</DialogTitle>
              </DialogHeader>
              <div className='space-y-4'>
                <div>
                  <Label>名称</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder='my-api'
                  />
                </div>
                <div>
                  <Label>基础 URL</Label>
                  <Input
                    value={form.base_url}
                    onChange={(e) => setForm({ ...form, base_url: e.target.value })}
                    placeholder='https://api.example.com'
                  />
                </div>
                <div>
                  <Label>认证方式</Label>
                  <Select
                    value={form.auth_type}
                    onValueChange={(v) => setForm({ ...form, auth_type: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='none'>无</SelectItem>
                      <SelectItem value='bearer'>Bearer Token</SelectItem>
                      <SelectItem value='api_key'>API Key</SelectItem>
                      <SelectItem value='basic'>Basic Auth</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>描述</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder='可选描述'
                  />
                </div>
                <Button onClick={handleCreate} className='w-full'>
                  创建
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className='mt-4 rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>基础 URL</TableHead>
                <TableHead>认证</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className='w-[80px]'>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center'>
                    加载中...
                  </TableCell>
                </TableRow>
              ) : !data?.items.length ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center text-muted-foreground'>
                    暂无应用，点击新建开始创建。
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className='font-medium'>{app.name}</TableCell>
                    <TableCell className='text-muted-foreground'>
                      {app.base_url}
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline'>{app.auth_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={app.status === 1 ? 'default' : 'secondary'}>
                        {app.status === 1 ? '启用' : '禁用'}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {new Date(app.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant='ghost'
                        size='icon'
                        onClick={() => handleDelete(app.id)}
                      >
                        <Trash2 className='h-4 w-4 text-destructive' />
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
              <Button variant='outline' size='sm' disabled={page <= 1} onClick={() => setPage(page - 1)}>
                上一页
              </Button>
              <Button variant='outline' size='sm' disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                下一页
              </Button>
            </div>
          </div>
        )}
      </Main>
    </>
  )
}
