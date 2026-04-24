import { useCallback } from 'react'
import type { VendorState, DebugTrace } from '@/config/vendors'

interface TestConnectionParams {
  vendor: string
  apiKey: string
  baseUrl: string
  model: string
}

interface TestResult {
  success: boolean
  latency: number
  message: string
  models?: string[]
  debug: DebugTrace | null
}

export function useConnectionTest(
  setState: (
    vendorId: string,
    updater: (prev: VendorState) => VendorState
  ) => void
) {
  const testConnection = useCallback(
    async (vendorId: string, params: TestConnectionParams) => {
      // Set testing state
      setState(vendorId, (prev) => ({
        ...prev,
        status: 'testing',
        latency: null,
        message: '',
        models: [],
        debug: null,
      }))

      try {
        const response = await fetch('/api/test-connection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        })

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`)
        }

        const result: TestResult = await response.json()

        setState(vendorId, (prev) => ({
          ...prev,
          status: result.success ? 'success' : 'error',
          latency: result.latency,
          message: result.message,
          models: result.models || [],
          debug: result.debug,
        }))
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err)
        setState(vendorId, (prev) => ({
          ...prev,
          status: 'error',
          latency: null,
          message: `请求代理服务器失败: ${errMsg}`,
          models: [],
          debug: null,
        }))
      }
    },
    [setState]
  )

  return { testConnection }
}