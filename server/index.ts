import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3721

app.use(cors())
app.use(express.json())

interface TestRequest {
  vendor: string
  apiKey: string
  baseUrl: string
  model?: string
}

interface DebugTrace {
  request: {
    method: string
    url: string
    headers: Record<string, string>
    body: unknown | null
  }
  response: {
    status: number
    statusText: string
    headers: Record<string, string>
    body: string
  } | null
  error: string | null
}

interface TestResult {
  success: boolean
  latency: number
  message: string
  models?: string[]
  debug: DebugTrace
}

function maskApiKey(key: string): string {
  if (key.length <= 8) return '***'
  return key.slice(0, 4) + '****' + key.slice(-4)
}

function headersToRecord(headers: Headers): Record<string, string> {
  const rec: Record<string, string> = {}
  headers.forEach((value, key) => {
    rec[key] = value
  })
  return rec
}

async function tracedFetch(
  url: string,
  options: RequestInit & { apiKeyRaw?: string }
): Promise<{ response: Response | null; debug: DebugTrace; responseBody: string }> {
  const { apiKeyRaw, ...fetchOptions } = options
  const reqHeaders: Record<string, string> = {}

  if (fetchOptions.headers) {
    const h = fetchOptions.headers as Record<string, string>
    for (const [k, v] of Object.entries(h)) {
      // Mask API key in debug output
      if (k.toLowerCase() === 'authorization' && apiKeyRaw) {
        reqHeaders[k] = `Bearer ${maskApiKey(apiKeyRaw)}`
      } else if (k.toLowerCase() === 'x-api-key' && apiKeyRaw) {
        reqHeaders[k] = maskApiKey(apiKeyRaw)
      } else {
        reqHeaders[k] = v
      }
    }
  }

  // Mask API key in URL query params
  let maskedUrl = url
  if (apiKeyRaw && url.includes(apiKeyRaw)) {
    maskedUrl = url.replace(apiKeyRaw, maskApiKey(apiKeyRaw))
  }

  const debug: DebugTrace = {
    request: {
      method: (fetchOptions.method || 'GET').toUpperCase(),
      url: maskedUrl,
      headers: reqHeaders,
      body: fetchOptions.body ? JSON.parse(fetchOptions.body as string) : null,
    },
    response: null,
    error: null,
  }

  try {
    const response = await fetch(url, fetchOptions)
    const responseBody = await response.text()

    debug.response = {
      status: response.status,
      statusText: response.statusText,
      headers: headersToRecord(response.headers),
      body: responseBody,
    }

    return { response, debug, responseBody }
  } catch (err) {
    debug.error = err instanceof Error ? err.message : String(err)
    return { response: null, debug, responseBody: '' }
  }
}

async function testOpenAICompatible(
  baseUrl: string,
  apiKey: string,
  _vendorName: string,
  model?: string
): Promise<TestResult> {
  const start = Date.now()

  if (model) {
    const url = `${baseUrl.replace(/\/$/, '')}/v1/chat/completions`
    const requestBody = {
      model,
      max_tokens: 1,
      messages: [{ role: 'user', content: 'hi' }],
    }
    const { response, debug, responseBody } = await tracedFetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(30000),
      apiKeyRaw: apiKey,
    })

    const latency = Date.now() - start

    if (!response) {
      return { success: false, latency, message: `连接失败: ${debug.error}`, debug }
    }
    if (response.ok) {
      return { success: true, latency, message: `连接成功，模型 ${model} 可用`, debug }
    }
    if (response.status === 401 || response.status === 403) {
      return { success: false, latency, message: `认证失败 (${response.status}): ${responseBody.slice(0, 200) || response.statusText}`, debug }
    }
    if (response.status === 404) {
      return { success: false, latency, message: `模型 ${model} 不存在或不可用: ${responseBody.slice(0, 200)}`, debug }
    }
    return { success: false, latency, message: `HTTP ${response.status}: ${responseBody.slice(0, 200) || response.statusText}`, debug }
  }

  // Fallback: list models
  const url = `${baseUrl.replace(/\/$/, '')}/v1/models`
  const { response, debug, responseBody } = await tracedFetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(15000),
    apiKeyRaw: apiKey,
  })

  const latency = Date.now() - start

  if (!response) {
    return { success: false, latency, message: `连接失败: ${debug.error}`, debug }
  }
  if (response.ok) {
    let models: string[] = []
    try {
      const data = JSON.parse(responseBody)
      models = data.data ? data.data.slice(0, 5).map((m: { id: string }) => m.id) : []
      return { success: true, latency, message: `连接成功，已获取到 ${data.data?.length || 0} 个模型`, models, debug }
    } catch {
      return { success: true, latency, message: '连接成功', debug }
    }
  }
  return { success: false, latency, message: `HTTP ${response.status}: ${responseBody.slice(0, 200) || response.statusText}`, debug }
}

async function testAnthropic(
  baseUrl: string,
  apiKey: string,
  model?: string
): Promise<TestResult> {
  const start = Date.now()
  const useModel = model || 'claude-3-haiku-20240307'
  const url = `${baseUrl.replace(/\/$/, '')}/v1/messages`
  const requestBody = {
    model: useModel,
    max_tokens: 1,
    messages: [{ role: 'user', content: 'hi' }],
  }

  const { response, debug, responseBody } = await tracedFetch(url, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(30000),
    apiKeyRaw: apiKey,
  })

  const latency = Date.now() - start

  if (!response) {
    return { success: false, latency, message: `连接失败: ${debug.error}`, debug }
  }
  if (response.ok) {
    return { success: true, latency, message: `连接成功，模型 ${useModel} 可用`, debug }
  }

  let errorMsg = response.statusText
  try {
    const errorData = JSON.parse(responseBody)
    errorMsg = errorData?.error?.message || errorMsg
  } catch { /* ignore */ }

  if (response.status === 401 || response.status === 403) {
    return { success: false, latency, message: `认证失败: ${errorMsg}`, debug }
  }
  if (response.status === 400 || response.status === 404) {
    return { success: true, latency, message: `连接成功 (API Key 有效，请求返回 ${response.status})`, debug }
  }
  return { success: false, latency, message: `HTTP ${response.status}: ${errorMsg}`, debug }
}

async function testGemini(
  baseUrl: string,
  apiKey: string,
  model?: string
): Promise<TestResult> {
  const start = Date.now()

  if (model) {
    const url = `${baseUrl.replace(/\/$/, '')}/v1beta/models/${model}:generateContent?key=${apiKey}`
    const requestBody = {
      contents: [{ parts: [{ text: 'hi' }] }],
      generationConfig: { maxOutputTokens: 1 },
    }
    const { response, debug, responseBody } = await tracedFetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(30000),
      apiKeyRaw: apiKey,
    })

    const latency = Date.now() - start

    if (!response) {
      return { success: false, latency, message: `连接失败: ${debug.error}`, debug }
    }
    if (response.ok) {
      return { success: true, latency, message: `连接成功，模型 ${model} 可用`, debug }
    }
    return { success: false, latency, message: `HTTP ${response.status}: ${responseBody.slice(0, 200) || response.statusText}`, debug }
  }

  // Fallback: list models
  const url = `${baseUrl.replace(/\/$/, '')}/v1beta/models?key=${apiKey}`
  const { response, debug, responseBody } = await tracedFetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    apiKeyRaw: apiKey,
  })

  const latency = Date.now() - start

  if (!response) {
    return { success: false, latency, message: `连接失败: ${debug.error}`, debug }
  }
  if (response.ok) {
    let models: string[] = []
    try {
      const data = JSON.parse(responseBody)
      models = data.models ? data.models.slice(0, 5).map((m: { name: string }) => m.name.replace('models/', '')) : []
      return { success: true, latency, message: `连接成功，已获取到 ${data.models?.length || 0} 个模型`, models, debug }
    } catch {
      return { success: true, latency, message: '连接成功', debug }
    }
  }
  return { success: false, latency, message: `HTTP ${response.status}: ${responseBody.slice(0, 200) || response.statusText}`, debug }
}

async function testBaiduWenxin(
  baseUrl: string,
  apiKey: string
): Promise<TestResult> {
  const start = Date.now()
  const parts = apiKey.split('|')
  if (parts.length === 2) {
    const [ak, sk] = parts
    const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${ak}&client_secret=${sk}`

    const { response, debug, responseBody } = await tracedFetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      apiKeyRaw: apiKey,
    })

    const latency = Date.now() - start

    if (!response) {
      return { success: false, latency, message: `连接失败: ${debug.error}`, debug }
    }
    if (response.ok) {
      try {
        const tokenData = JSON.parse(responseBody)
        if (tokenData.access_token) {
          return { success: true, latency, message: '连接成功，已获取到访问令牌', debug }
        }
      } catch { /* ignore */ }
    }
    return { success: false, latency, message: '获取访问令牌失败，请检查 API Key 和 Secret Key', debug }
  }

  return testOpenAICompatible(baseUrl, apiKey, '百度文心')
}

app.post('/api/test-connection', async (req, res) => {
  const { vendor, apiKey, baseUrl, model } = req.body as TestRequest

  if (!vendor || !apiKey || !baseUrl) {
    res.json({
      success: false,
      latency: 0,
      message: '缺少必要参数: vendor, apiKey, baseUrl',
      debug: null,
    })
    return
  }

  let result: TestResult

  switch (vendor) {
    case 'anthropic':
      result = await testAnthropic(baseUrl, apiKey, model)
      break
    case 'google':
      result = await testGemini(baseUrl, apiKey, model)
      break
    case 'baidu':
      result = await testBaiduWenxin(baseUrl, apiKey)
      break
    default:
      result = await testOpenAICompatible(baseUrl, apiKey, vendor, model)
      break
  }

  res.json(result)
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`API Test Server running on http://localhost:${PORT}`)
})