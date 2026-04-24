import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Moon, Sun, Zap } from 'lucide-react'

interface HeaderProps {
  isDark: boolean
  onToggleTheme: () => void
  onTestAll: () => void
  isBatchTesting: boolean
  stats: { total: number; success: number; error: number; testing: number }
}

export function Header({
  isDark,
  onToggleTheme,
  onTestAll,
  isBatchTesting,
  stats,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight">
              API Connect
            </h1>
            <p className="text-xs text-muted-foreground">
              大模型 API 连接测试
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Stats summary */}
          <div className="hidden items-center gap-4 text-xs sm:flex">
            <span className="text-muted-foreground">
              共 <strong className="text-foreground">{stats.total}</strong> 个接口
            </span>
            {stats.success > 0 && (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-success" />
                <span className="text-success">{stats.success} 已连通</span>
              </span>
            )}
            {stats.error > 0 && (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-destructive" />
                <span className="text-destructive">{stats.error} 失败</span>
              </span>
            )}
            {stats.testing > 0 && (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-warning animate-pulse-dot" />
                <span className="text-warning">{stats.testing} 测试中</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onTestAll}
              disabled={isBatchTesting}
              className={cn(isBatchTesting && 'opacity-70')}
            >
              <Zap className={cn('mr-1.5 h-3.5 w-3.5', isBatchTesting && 'animate-pulse-dot')} />
              {isBatchTesting ? '测试中...' : '全部测试'}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              className="h-9 w-9"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}