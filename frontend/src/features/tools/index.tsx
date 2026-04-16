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

export function Tools() {
  const [page] = useState(1)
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
      toast.success('Application created')
      setOpen(false)
      setForm({ name: '', base_url: '', auth_type: 'none', description: '' })
    } catch {
      toast.error('Failed to create application')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteApp.mutateAsync(id)
      toast.success('Application deleted')
    } catch {
      toast.error('Failed to delete application')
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
            <h1 className='text-2xl font-bold tracking-tight'>Applications</h1>
            <p className='text-muted-foreground'>
              Manage your API applications and their configurations.
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                New App
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Application</DialogTitle>
              </DialogHeader>
              <div className='space-y-4'>
                <div>
                  <Label>Name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder='my-api'
                  />
                </div>
                <div>
                  <Label>Base URL</Label>
                  <Input
                    value={form.base_url}
                    onChange={(e) => setForm({ ...form, base_url: e.target.value })}
                    placeholder='https://api.example.com'
                  />
                </div>
                <div>
                  <Label>Auth Type</Label>
                  <Select
                    value={form.auth_type}
                    onValueChange={(v) => setForm({ ...form, auth_type: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='none'>None</SelectItem>
                      <SelectItem value='bearer'>Bearer Token</SelectItem>
                      <SelectItem value='api_key'>API Key</SelectItem>
                      <SelectItem value='basic'>Basic Auth</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder='Optional description'
                  />
                </div>
                <Button onClick={handleCreate} className='w-full'>
                  Create
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className='mt-4 rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Base URL</TableHead>
                <TableHead>Auth</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className='w-[80px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center'>
                    Loading...
                  </TableCell>
                </TableRow>
              ) : (
                data?.items.map((app) => (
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
                        {app.status === 1 ? 'Active' : 'Disabled'}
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
      </Main>
    </>
  )
}