import { useState, useCallback, useMemo, useEffect } from 'react'
import { Header } from '@/components/Header'
import { VendorCard } from '@/components/VendorCard'
import { useConnectionTest } from '@/hooks/useConnectionTest'
import { vendors, createInitialState } from '@/config/vendors'
import type { VendorState } from '@/config/vendors'

function App() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  const [vendorStates, setVendorStates] = useState<Record<string, VendorState>>(
    createInitialState
  )

  // Apply theme class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const updateVendorState = useCallback(
    (vendorId: string, updater: (prev: VendorState) => VendorState) => {
      setVendorStates((prev) => ({
        ...prev,
        [vendorId]: updater(prev[vendorId]),
      }))
    },
    []
  )

  const { testConnection } = useConnectionTest(updateVendorState)

  const handleTest = useCallback(
    (vendorId: string) => {
      const state = vendorStates[vendorId]
      if (!state.apiKey) return
      testConnection(vendorId, {
        vendor: vendorId,
        apiKey: state.apiKey,
        baseUrl: state.baseUrl,
        model: state.model,
      })
    },
    [vendorStates, testConnection]
  )

  const handleTestAll = useCallback(() => {
    for (const vendor of vendors) {
      const state = vendorStates[vendor.id]
      if (state.apiKey) {
        testConnection(vendor.id, {
          vendor: vendor.id,
          apiKey: state.apiKey,
          baseUrl: state.baseUrl,
          model: state.model,
        })
      }
    }
  }, [vendorStates, testConnection])

  const handleReset = useCallback(
    (vendorId: string) => {
      const vendor = vendors.find((v) => v.id === vendorId)
      if (!vendor) return
      updateVendorState(vendorId, (prev) => ({
        ...prev,
        status: 'idle',
        latency: null,
        message: '',
        models: [],
        debug: null,
      }))
    },
    [updateVendorState]
  )

  const stats = useMemo(() => {
    const states = Object.values(vendorStates)
    return {
      total: states.length,
      success: states.filter((s) => s.status === 'success').length,
      error: states.filter((s) => s.status === 'error').length,
      testing: states.filter((s) => s.status === 'testing').length,
    }
  }, [vendorStates])

  const isBatchTesting = stats.testing > 0

  return (
    <div className="min-h-screen gradient-surface">
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onTestAll={handleTestAll}
        isBatchTesting={isBatchTesting}
        stats={stats}
      />

      <main className="container py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight">连接测试</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            输入各厂商 API Key 并测试连接状态，支持自定义 Base URL 以适配代理或私有化部署。
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {vendors.map((vendor) => (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              state={vendorStates[vendor.id]}
              onApiKeyChange={(value) =>
                updateVendorState(vendor.id, (prev) => ({
                  ...prev,
                  apiKey: value,
                }))
              }
              onBaseUrlChange={(value) =>
                updateVendorState(vendor.id, (prev) => ({
                  ...prev,
                  baseUrl: value,
                }))
              }
              onModelChange={(value) =>
                updateVendorState(vendor.id, (prev) => ({
                  ...prev,
                  model: value,
                }))
              }
              onToggleShowKey={() =>
                updateVendorState(vendor.id, (prev) => ({
                  ...prev,
                  showKey: !prev.showKey,
                }))
              }
              onTest={() => handleTest(vendor.id)}
              onReset={() => handleReset(vendor.id)}
            />
          ))}
        </div>

        <footer className="mt-12 border-t pt-6 text-center text-xs text-muted-foreground">
          <p>
            API Key 仅在浏览器本地使用，不会上传或存储至任何第三方服务器。测试请求通过本地代理服务器转发。
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App