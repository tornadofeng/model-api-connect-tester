# Model API Connect Tester

A lightweight local tool for testing connectivity to multiple LLM providers from one interface.

This project provides a React + Vite frontend and an Express proxy server. Developers can quickly verify whether an API key, base URL, and model name are valid, and inspect request/response details for debugging.

## Features

- Test API connectivity for multiple model vendors in one page
- Support custom `Base URL` for proxy endpoints or private deployments
- Support single test and batch test
- Show connection status, latency, and response messages
- Display a short list of available models when supported by the vendor API
- Show debug details including request, response, headers, and errors
- Mask API keys in debug output to reduce accidental exposure
- Built-in dark mode toggle

## Supported Vendors

- OpenAI
- Anthropic Claude
- Google Gemini
- DeepSeek
- Zhipu ChatGLM
- Baidu Wenxin
- Alibaba Tongyi
- Moonshot Kimi
- MiniMax

## Tech Stack

- React 18
- Vite 6
- TypeScript
- Tailwind CSS
- Express

## Project Structure

```text
.
├─ src/                  # Frontend source code
│  ├─ components/        # UI components
│  ├─ config/            # Vendor configuration
│  ├─ hooks/             # Frontend business hooks
│  └─ lib/               # Utility functions
├─ server/               # Local proxy server
├─ index.html            # Vite entry
├─ package.json          # Project scripts and dependencies
└─ README.md
```

## Getting Started

### Requirements

- Node.js 18 or later recommended
- npm

### Install Dependencies

```bash
npm install
```

### Start in Development Mode

```bash
npm run dev
```

This command starts:

- Vite frontend dev server
- Express backend test server

By default, the backend runs on:

```text
http://localhost:3721
```

### Build for Production

```bash
npm run build
```

### Preview Frontend Build

```bash
npm run preview
```

## How It Works

1. Enter the API key for a vendor.
2. Optionally adjust the model name.
3. Expand and edit the `Base URL` if you use a proxy or private endpoint.
4. Click `Test Connection` for a single vendor, or test all configured vendors.
5. Review status, latency, returned message, and debug details.

## Request Flow

- The frontend sends a request to the local backend endpoint: `/api/test-connection`
- The backend forwards the request to the target vendor API
- The backend returns normalized test results to the frontend
- Debug information is shown in the UI, with API keys masked before display

## Security Notes

- API keys are entered locally in the browser UI
- Debug output masks `Authorization` and `x-api-key` values
- This project is intended for local development and troubleshooting
- Do not deploy this tool to a public environment without additional authentication and security hardening

## Available Scripts

- `npm run dev`: start frontend and backend in development mode
- `npm run dev:client`: start only the Vite frontend
- `npm run dev:server`: start only the Express backend
- `npm run build`: build the frontend project
- `npm run preview`: preview the built frontend

## Notes

- Some vendors support model listing, while others mainly validate connectivity through a test request
- Custom `Base URL` is useful for API gateways, reverse proxies, and compatible private deployments
- The repository ignores local cache, dependency, environment, and build output files through `.gitignore`

## License

No license has been added yet. If you plan to open source this project, consider adding a `LICENSE` file.
