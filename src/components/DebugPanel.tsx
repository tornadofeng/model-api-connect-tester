import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { DebugTrace } from '@/config/vendors'
import { Bug, X, Copy, Check } from 'lucide-react'

interface DebugPanelProps {
  debug: DebugTrace
  vendorName: string
  className?: string
}

function JsonBlock({ label, data }: { label: string; data: unknown }) {
  const [copied, setCopied] = useState(false)
  const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2)

  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  let displayText = text
  if (typeof data === 'string') {
    try {
      displayText = JSON.stringify(JSON.parse(data), null, 2)
    } catch {
      displayText = data
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      <pre className="max-h-64 overflow-auto rounded-lg bg-secondary/60 p-4 text-xs leading-relaxed text-foreground font-mono whitespace-pre-wrap break-all">
        {displayText}
      </pre>
    </div>
  )
}

export function DebugPanel({ debug, vendorName, className }: DebugPanelProps) {
  const [open, setOpen] = useState(false)

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
  }, [])

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, handleKeyDown])

  return (
    <>
      <div className={cn('border-t pt-3', className)}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <Bug className="h-3.5 w-3.5" />
          查看调试信息
        </button>
      </div>

      {/* Modal overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />

          {/* Modal */}
          <div
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border bg-card shadow-card-hover animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div className="flex items-center gap-2">
                <Bug className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold">
                  调试信息 - {vendorName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Request */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                    REQUEST
                  </span>
                  <span className="text-sm font-mono text-foreground">
                    {debug.request.method}
                  </span>
                </div>
                <JsonBlock label="URL" data={debug.request.url} />

                {Object.keys(debug.request.headers).length > 0 && (
                  <JsonBlock label="Request Headers" data={debug.request.headers} />
                )}

                {debug.request.body != null && (
                  <JsonBlock label="Request Body" data={debug.request.body} />
                )}
              </div>

              {/* Divider */}
              <div className="border-t" />

              {/* Response */}
              {debug.response && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'rounded px-2 py-0.5 text-xs font-bold',
                        debug.response.status >= 200 && debug.response.status < 300
                          ? 'bg-success/10 text-success'
                          : 'bg-destructive/10 text-destructive'
                      )}
                    >
                      RESPONSE
                    </span>
                    <span className="text-sm font-mono text-foreground">
                      {debug.response.status} {debug.response.statusText}
                    </span>
                  </div>

                  <JsonBlock label="Response Headers" data={debug.response.headers} />
                  <JsonBlock label="Response Body" data={debug.response.body} />
                </div>
              )}

              {/* Error */}
              {debug.error && (
                <div className="space-y-2">
                  <span className="rounded bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">
                    ERROR
                  </span>
                  <pre className="rounded-lg bg-destructive/5 p-4 text-xs text-destructive font-mono whitespace-pre-wrap break-all">
                    {debug.error}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}