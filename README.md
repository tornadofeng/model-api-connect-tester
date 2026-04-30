# Model API Connect Tester

一个用于测试多家大模型 API 连通性的本地工具。

这个项目由 React + Vite 前端和 Express 本地代理服务组成，开发者可以在一个页面里快速验证不同厂商的 API Key、Base URL 和模型名称是否可用，并查看请求与响应调试信息，方便排查接入问题。

## 项目结构

```text
.
├─ src/                  # 前端源码
│  ├─ components/        # UI 组件
│  ├─ config/            # 厂商配置
│  ├─ hooks/             # 前端业务 Hook
│  └─ lib/               # 工具函数
├─ server/               # 本地代理服务
├─ index.html            # Vite 入口文件
├─ package.json          # 项目脚本与依赖
└─ README.md
```

## 快速开始

### 环境要求

- 推荐 Node.js 18 及以上
- npm

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
npm run dev
```

该命令会同时启动：

- Vite 前端开发服务
- Express 本地测试服务

默认情况下，本地后端服务运行在：

```text
http://localhost:3721
```

## 使用说明

1. 在对应厂商卡片中输入 API Key。
2. 按需修改模型名称。
3. 如果你使用代理地址或私有化接口，可以展开并修改 `Base URL`。
4. 点击“测试连接”测试单个厂商，或使用顶部批量测试功能。
5. 查看测试状态、响应耗时、返回信息和调试详情。
