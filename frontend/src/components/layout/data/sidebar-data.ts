import {
  LayoutDashboard,
  Package,
  Settings,
  UserCog,
  Wrench,
  Bell,
  Palette,
  Monitor,
  HelpCircle,
  KeyRound,
  ScrollText,
  Command,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'admin',
    email: 'admin@mcp-gateway.local',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'MCP Gateway',
      logo: Command,
      plan: '可配置化工具服务',
    },
  ],
  navGroups: [
    {
      title: '导航',
      items: [
        {
          title: '仪表板',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: '应用管理',
          url: '/apps',
          icon: Package,
        },
        {
          title: '工具管理',
          url: '/tools',
          icon: Wrench,
        },
        {
          title: 'SK 密钥',
          url: '/keys',
          icon: KeyRound,
        },
        {
          title: '调用日志',
          url: '/logs',
          icon: ScrollText,
        },
      ],
    },
    {
      title: '其他',
      items: [
        {
          title: '设置',
          icon: Settings,
          items: [
            {
              title: '个人资料',
              url: '/settings',
              icon: UserCog,
            },
            {
              title: '账户',
              url: '/settings/account',
              icon: Wrench,
            },
            {
              title: '外观',
              url: '/settings/appearance',
              icon: Palette,
            },
            {
              title: '通知',
              url: '/settings/notifications',
              icon: Bell,
            },
            {
              title: '显示',
              url: '/settings/display',
              icon: Monitor,
            },
          ],
        },
        {
          title: '帮助中心',
          url: '/help-center',
          icon: HelpCircle,
        },
      ],
    },
  ],
}
