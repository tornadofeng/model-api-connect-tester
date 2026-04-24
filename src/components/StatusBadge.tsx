import { cn } from '@/lib/utils'
import type { ConnectionStatus } from '@/config/vendors'
import { CheckCircle2, XCircle, Loader2, Circle } from 'lucide-react'

interface StatusBadgeProps {
  status: ConnectionStatus
  latency: number | null
  className?: string
}

const statusConfig: Record<
  ConnectionStatus,
  { label: string; className: string; Icon: React.FC<{ className?: string }> }
> = {
  idle: {
    label: '未测试',
    className: 'bg-muted text-muted-foreground',
    Icon: Circle,
  },
  testing: {
    label: '测试中',
    className: 'bg-warning/15 text-warning',
    Icon: Loader2,
  },
  success: {
    label: '已连通',
    className: 'bg-success/15 text-success',
    Icon: CheckCircle2,
  },
  error: {
    label: '连接失败',
    className: 'bg-destructive/15 text-destructive',
    Icon: XCircle,
  },
}

export function StatusBadge({ status, latency, className }: StatusBadgeProps) {
  const config = statusConfig[status]
  const { Icon } = config

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
          config.className
        )}
      >
        <Icon
          className={cn(
            'h-3.5 w-3.5',
            status === 'testing' && 'animate-spin-slow'
          )}
        />
        {config.label}
      </span>
      {latency !== null && status !== 'idle' && (
        <span className="text-xs text-muted-foreground">{latency}ms</span>
      )}
    </div>
  )
}