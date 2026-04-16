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

export function CallLogs() {
  const [page] = useState(1)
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
      toast.success('SK Key created')
    } catch {
      toast.error('Failed to create SK Key')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteKey.mutateAsync(id)
      toast.success('SK Key deleted')
    } catch {
      toast.error('Failed to delete SK Key')
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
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
            <h1 className='text-2xl font-bold tracking-tight'>SK Keys</h1>
            <p className='text-muted-foreground'>
              Manage secret keys for MCP client authentication.
            </p>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setNewKey(null) }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                New Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create SK Key</DialogTitle>
              </DialogHeader>
              {newKey ? (
                <div className='space-y-4'>
                  <p className='text-sm text-muted-foreground'>
                    Copy this key now. You won&apos;t be able to see it again.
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
                    <Label>Name</Label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder='My API Key'
                    />
                  </div>
                  <div>
                    <Label>Expires At (optional)</Label>
                    <Input
                      type='datetime-local'
                      value={form.expires_at}
                      onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                    />
                  </div>
                  <Button onClick={handleCreate} className='w-full'>Create</Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>

        <div className='mt-4 rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Key</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className='w-[80px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className='text-center'>Loading...</TableCell>
                </TableRow>
              ) : (
                data?.items.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell className='font-medium'>{key.name}</TableCell>
                    <TableCell>
                      <code className='text-xs bg-muted px-2 py-1 rounded'>
                        {key.key.slice(0, 12)}...
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant={key.status === 1 ? 'default' : 'secondary'}>
                        {key.status === 1 ? 'Active' : 'Disabled'}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-muted-foreground'>
                      {key.expires_at ? new Date(key.expires_at).toLocaleDateString() : 'Never'}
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
      </Main>
    </>
  )
}