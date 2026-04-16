import { useState } from 'react'
import { Plus, Trash2, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { useSKKeys, useCreateSKKey, useDeleteSKKey } from '@/hooks/use-keys'

export function SKKeys() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useSKKeys(page)
  const createKey = useCreateSKKey()
  const deleteKey = useDeleteSKKey()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', expires_at: '' })
  const [newKey, setNewKey] = useState<string | null>(null)

  const handleCreate = async () => {
    try {
      const result = await createKey.mutateAsync({
        name: form.name,
        app_ids: [],
        permissions: {},
        status: 1,
        expires_at: form.expires_at || null,
      } as any)
      setNewKey(result.data.data.key)
      toast.success('SK 密钥创建成功')
    } catch {
      toast.error('SK 密钥创建失败')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteKey.mutateAsync(id)
      toast.success('SK 密钥已删除')
    } catch {
      toast.error('删除 SK 密钥失败')
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('已复制到剪贴板')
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
            <h1 className='text-2xl font-bold tracking-tight'>SK 密钥</h1>
            <p className='text-muted-foreground'>
              管理 MCP 客户端认证密钥。
            </p>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setNewKey(null) }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                新建密钥
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建 SK 密钥</DialogTitle>
              </DialogHeader>
              {newKey ? (
                <div className='space-y-4'>
                  <p className='text-sm text-muted-foreground'>
                    请立即复制此密钥，之后将无法再次查看。
                  </p>
                  <div className='flex items-center gap-2'>
                    <code className='flex-1 bg-muted p-3 rounded-md text-sm font-mono break-all'>
                      {newKey}
                    </code>
                    <Button variant='outline' size='icon' onClick={() => copyToClipboard(newKey)}>
                      <Copy className='h-4 w-4' />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className='space-y-4'>
                  <div>
                    <Label>名称</Label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder='我的 API 密钥'
                    />
                  </div>
                  <div>
                    <Label>过期时间（可选）</Label>
                    <Input
                      type='datetime-local'
                      value={form.expires_at}
                      onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                    />
                  </div>
                  <Button onClick={handleCreate} className='w-full'>创建</Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>

        <div className='mt-4 rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>密钥</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>过期时间</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className='w-[80px]'>操作</TableHead>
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
                    暂无密钥，点击新建开始创建。
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell className='font-medium'>{key.name}</TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <code className='text-xs bg-muted px-2 py-1 rounded'>
                          {key.key.slice(0, 12)}...
                        </code>
                        <Button variant='ghost' size='icon' className='h-6 w-6' onClick={() => copyToClipboard(key.key)}>
                          <Copy className='h-3 w-3' />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={key.status === 1 ? 'default' : 'secondary'}>
                        {key.status === 1 ? '启用' : '禁用'}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {key.expires_at ? new Date(key.expires_at).toLocaleDateString() : '永不过期'}
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {new Date(key.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button variant='ghost' size='icon' onClick={() => handleDelete(key.id)}>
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
              <Button variant='outline' size='sm' disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</Button>
              <Button variant='outline' size='sm' disabled={page >= totalPages} onClick={() => setPage(page + 1)}>下一页</Button>
            </div>
          </div>
        )}
      </Main>
    </>
  )
}
