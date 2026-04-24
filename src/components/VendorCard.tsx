import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/StatusBadge'
import { DebugPanel } from '@/components/DebugPanel'
import type { VendorConfig, VendorState } from '@/config/vendors'
import { Play, Eye, EyeOff, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react'

interface VendorCardProps {
  vendor: VendorConfig
  state: VendorState
  onApiKeyChange: (value: string) => void
  onBaseUrlChange: (value: string) => void
  onModelChange: (value: string) => void
  onToggleShowKey: () => void
  onTest: () => void
  onReset: () => void
}

export function VendorCard({
  vendor,
  state,
  onApiKeyChange,
  onBaseUrlChange,
  onModelChange,
  onToggleShowKey,
  onTest,
  onReset,
}: VendorCardProps) {
  const [expanded, setExpanded] = useState(false)
  const isTesting = state.status === 'testing'
  const hasResult = state.status === 'success' || state.status === 'error'

  return (
    <Card
      className={cn(
        'group relative overflow-hidden transition-all duration-300 hover:shadow-card-hover',
        state.status === 'success' && 'border-success/30',
        state.status === 'error' && 'border-destructive/30'
      )}
    >
      {/* Color accent bar */}
      <div
        className="absolute left-0 top-0 h-full w-1 rounded-l-lg transition-colors duration-300"
        style={{
          backgroundColor:
            state.status === 'success'
              ? 'hsl(var(--success))'
              : state.status === 'error'
                ? 'hsl(var(--destructive))'
                : state.status === 'testing'
                  ? 'hsl(var(--warning))'
                  : `hsl(${vendor.color})`,
        }}
      />

      <CardHeader className="pb-3 pl-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-primary-foreground"
              style={{ backgroundColor: `hsl(${vendor.color})` }}
            >
              {vendor.icon}
            </div>
            <div>
              <h3 className="text-base font-semibold">{vendor.name}</h3>
              <p className="text-xs text-muted-foreground">
                {vendor.description}
              </p>
            </div>
          </div>
          <StatusBadge status={state.status} latency={state.latency} />
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pl-6">
        {/* API Key */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            API Key
          </label>
          <div className="relative">
            <Input
              type={state.showKey ? 'text' : 'password'}
              value={state.apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder={vendor.apiKeyPlaceholder}
              className="pr-10 font-mono text-xs"
            />
            <button
              type="button"
              onClick={onToggleShowKey}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {state.showKey ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Model */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            模型
          </label>
          <Input
            type="text"
            value={state.model}
            onChange={(e) => onModelChange(e.target.value)}
            placeholder={vendor.modelPlaceholder}
            className="font-mono text-xs"
          />
        </div>

        {/* Base URL - collapsible */}
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Base URL
            {expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
          {expanded && (
            <Input
              type="text"
              value={state.baseUrl}
              onChange={(e) => onBaseUrlChange(e.target.value)}
              placeholder="https://..."
              className="animate-slide-up font-mono text-xs"
            />
          )}
        </div>

        {/* Message */}
        {hasResult && state.message && (
          <div
            className={cn(
              'animate-slide-up rounded-md px-3 py-2 text-xs',
              state.status === 'success'
                ? 'bg-success/10 text-success'
                : 'bg-destructive/10 text-destructive'
            )}
          >
            {state.message}
          </div>
        )}

        {/* Models list */}
        {state.models.length > 0 && (
          <div className="animate-slide-up">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
              可用模型:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {state.models.map((model) => (
                <span
                  key={model}
                  className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                >
                  {model}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            size="sm"
            onClick={onTest}
            disabled={isTesting || !state.apiKey}
            className="flex-1"
          >
            <Play className={cn('mr-1.5 h-3.5 w-3.5', isTesting && 'animate-pulse-dot')} />
            {isTesting ? '测试中...' : '测试连接'}
          </Button>
          {hasResult && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* Debug Panel */}
        {hasResult && state.debug && (
          <DebugPanel debug={state.debug} vendorName={vendor.name} />
        )}
      </CardContent>
    </Card>
  )
}