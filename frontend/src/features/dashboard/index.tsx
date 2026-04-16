import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { useApps } from '@/hooks/use-apps'
import { useTools } from '@/hooks/use-tools'
import { useSKKeys } from '@/hooks/use-keys'
import { useCallLogs } from '@/hooks/use-logs'
import { Activity, Key, Wrench, Server } from 'lucide-react'

export function Dashboard() {
  const { data: appsData } = useApps(1, 1)
  const { data: toolsData } = useTools(1, 1)
  const { data: keysData } = useSKKeys(1, 1)
  const { data: logsData } = useCallLogs(1, 1)

  const stats = [
    {
      title: '应用数',
      value: appsData?.total ?? 0,
      description: '已注册的 API 应用',
      icon: Server,
    },
    {
      title: '工具数',
      value: toolsData?.total ?? 0,
      description: '已配置的 MCP 工具',
      icon: Wrench,
    },
    {
      title: '密钥数',
      value: keysData?.total ?? 0,
      description: '活跃的 SK 密钥',
      icon: Key,
    },
    {
      title: '调用次数',
      value: logsData?.total ?? 0,
      description: '工具执行总次数',
      icon: Activity,
    },
  ]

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
        <div className='mb-2'>
          <h1 className='text-2xl font-bold tracking-tight'>仪表板</h1>
          <p className='text-muted-foreground'>
            MCP Gateway 平台概览。
          </p>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  {stat.title}
                </CardTitle>
                <stat.icon className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{stat.value}</div>
                <p className='text-xs text-muted-foreground'>
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='mt-6 grid grid-cols-1 gap-4 lg:grid-cols-7'>
          <Card className='col-span-1 lg:col-span-4'>
            <CardHeader>
              <CardTitle>最近调用</CardTitle>
              <CardDescription>最新的工具执行记录</CardDescription>
            </CardHeader>
            <CardContent>
              <RecentCallsList />
            </CardContent>
          </Card>
          <Card className='col-span-1 lg:col-span-3'>
            <CardHeader>
              <CardTitle>快速信息</CardTitle>
              <CardDescription>MCP Gateway 端点</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>SSE 端点</span>
                  <code className='text-xs bg-muted px-2 py-1 rounded'>/sse</code>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>StreamableHTTP</span>
                  <code className='text-xs bg-muted px-2 py-1 rounded'>/mcp</code>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>管理 API</span>
                  <code className='text-xs bg-muted px-2 py-1 rounded'>/api/v1</code>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>认证方式</span>
                  <code className='text-xs bg-muted px-2 py-1 rounded'>?key=sk_xxx</code>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

function RecentCallsList() {
  const { data, isLoading } = useCallLogs(1, 5)

  if (isLoading) {
    return <p className='text-sm text-muted-foreground'>加载中...</p>
  }

  if (!data?.items.length) {
    return (
      <p className='text-sm text-muted-foreground'>
        暂无调用记录，执行工具后记录将显示在此处。
      </p>
    )
  }

  return (
    <ul className='space-y-3'>
      {data.items.map((log) => (
        <li key={log.id} className='flex items-center justify-between gap-3'>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium'>
              {log.tool?.display_name || log.tool?.name || '未知工具'}
            </p>
            <p className='text-xs text-muted-foreground'>
              {log.sk_key?.name || '未知密钥'} &middot;{' '}
              {new Date(log.created_at).toLocaleString()}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <span
              className={`text-xs font-medium ${
                log.status_code >= 200 && log.status_code < 300
                  ? 'text-green-600'
                  : log.status_code >= 400
                    ? 'text-red-600'
                    : 'text-yellow-600'
              }`}
            >
              {log.status_code}
            </span>
            <span className='text-xs text-muted-foreground'>
              {log.duration_ms}ms
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
