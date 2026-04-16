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
      plan: 'Configurable Tool Server',
    },
  ],
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'Applications',
          url: '/apps',
          icon: Package,
        },
        {
          title: 'Tools',
          url: '/tools',
          icon: Wrench,
        },
        {
          title: 'SK Keys',
          url: '/keys',
          icon: KeyRound,
        },
        {
          title: 'Call Logs',
          url: '/logs',
          icon: ScrollText,
        },
      ],
    },
    {
      title: 'Other',
      items: [
        {
          title: 'Settings',
          icon: Settings,
          items: [
            {
              title: 'Profile',
              url: '/settings',
              icon: UserCog,
            },
            {
              title: 'Account',
              url: '/settings/account',
              icon: Wrench,
            },
            {
              title: 'Appearance',
              url: '/settings/appearance',
              icon: Palette,
            },
            {
              title: 'Notifications',
              url: '/settings/notifications',
              icon: Bell,
            },
            {
              title: 'Display',
              url: '/settings/display',
              icon: Monitor,
            },
          ],
        },
        {
          title: 'Help Center',
          url: '/help-center',
          icon: HelpCircle,
        },
      ],
    },
  ],
}
