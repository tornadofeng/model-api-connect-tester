export type ConnectionStatus = 'idle' | 'testing' | 'success' | 'error'

export interface DebugTrace {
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

export interface VendorConfig {
  id: string
  name: string
  description: string
  defaultBaseUrl: string
  defaultModel: string
  modelPlaceholder: string
  apiKeyPlaceholder: string
  icon: string
  color: string
}

export interface VendorState {
  apiKey: string
  baseUrl: string
  model: string
  status: ConnectionStatus
  latency: number | null
  message: string
  models: string[]
  debug: DebugTrace | null
  showKey: boolean
}

export const vendors: VendorConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'GPT-4o, GPT-4, GPT-3.5 系列模型',
    defaultBaseUrl: 'https://api.openai.com',
    defaultModel: 'gpt-4o-mini',
    modelPlaceholder: '如 gpt-4o, gpt-4o-mini',
    apiKeyPlaceholder: 'sk-...',
    icon: 'O',
    color: '168 75% 42%',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Claude 3.5 Sonnet, Claude 3 Opus/Haiku',
    defaultBaseUrl: 'https://api.anthropic.com',
    defaultModel: 'claude-3-haiku-20240307',
    modelPlaceholder: '如 claude-3-5-sonnet-20241022',
    apiKeyPlaceholder: 'sk-ant-...',
    icon: 'A',
    color: '24 80% 52%',
  },
  {
    id: 'google',
    name: 'Google Gemini',
    description: 'Gemini Pro, Gemini Ultra 系列模型',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com',
    defaultModel: 'gemini-pro',
    modelPlaceholder: '如 gemini-pro, gemini-1.5-flash',
    apiKeyPlaceholder: 'AIza...',
    icon: 'G',
    color: '217 89% 51%',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: 'DeepSeek-V3, DeepSeek-R1 推理模型',
    defaultBaseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
    modelPlaceholder: '如 deepseek-chat, deepseek-reasoner',
    apiKeyPlaceholder: 'sk-...',
    icon: 'D',
    color: '210 70% 50%',
  },
  {
    id: 'zhipu',
    name: '智谱 ChatGLM',
    description: 'GLM-4, GLM-3-Turbo 系列模型',
    defaultBaseUrl: 'https://open.bigmodel.cn',
    defaultModel: 'glm-4-flash',
    modelPlaceholder: '如 glm-4, glm-4-flash',
    apiKeyPlaceholder: '输入 API Key...',
    icon: '智',
    color: '250 65% 55%',
  },
  {
    id: 'baidu',
    name: '百度文心',
    description: 'ERNIE-Bot 4.0, ERNIE-Bot Turbo',
    defaultBaseUrl: 'https://aip.baidubce.com',
    defaultModel: 'ernie-bot-turbo',
    modelPlaceholder: '如 ernie-bot-4, ernie-bot-turbo',
    apiKeyPlaceholder: 'API Key | Secret Key',
    icon: '文',
    color: '215 90% 48%',
  },
  {
    id: 'tongyi',
    name: '阿里通义',
    description: '通义千问 Qwen-Max, Qwen-Plus 系列',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode',
    defaultModel: 'qwen-turbo',
    modelPlaceholder: '如 qwen-max, qwen-turbo',
    apiKeyPlaceholder: 'sk-...',
    icon: '通',
    color: '18 85% 52%',
  },
  {
    id: 'moonshot',
    name: '月之暗面 Kimi',
    description: 'Moonshot-v1-8k/32k/128k 模型',
    defaultBaseUrl: 'https://api.moonshot.cn',
    defaultModel: 'moonshot-v1-8k',
    modelPlaceholder: '如 moonshot-v1-8k, moonshot-v1-32k',
    apiKeyPlaceholder: 'sk-...',
    icon: '月',
    color: '270 60% 55%',
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    description: 'MiniMax-2.5-Turbo, abab 系列模型',
    defaultBaseUrl: 'https://api.minimaxi.com',
    defaultModel: 'minimax-2.5-turbo',
    modelPlaceholder: '如 minimax-2.5-turbo, abab6.5-chat',
    apiKeyPlaceholder: '输入 API Key...',
    icon: 'M',
    color: '340 72% 52%',
  },
]

export function createInitialState(): Record<string, VendorState> {
  const state: Record<string, VendorState> = {}
  for (const vendor of vendors) {
    state[vendor.id] = {
      apiKey: '',
      baseUrl: vendor.defaultBaseUrl,
      model: vendor.defaultModel,
      status: 'idle',
      latency: null,
      message: '',
      models: [],
      debug: null,
      showKey: false,
    }
  }
  return state
}