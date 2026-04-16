import { createFileRoute } from '@tanstack/react-router'
import { SKKeys } from '@/features/sk-keys'

export const Route = createFileRoute('/_authenticated/keys/')({
  component: SKKeys,
})
