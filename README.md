# Write Chat

A modern, polished chat application with LLM integration and voice input (speech-to-text).

![Write Chat Interface](docs/screenshot.png)

## Features

- 💬 **Chat with AI** - Send messages and receive intelligent responses from OpenAI's LLM
- 🎤 **Voice Input** - Use your microphone to speak instead of typing
- ✨ **Modern UI** - Clean, minimal design with smooth animations
- 📱 **Responsive** - Works great on desktop and mobile devices
- 🌙 **Dark Mode** - Automatic dark mode support based on system preferences

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React 19 + TypeScript + Vite |
| Backend | Express.js (Node.js) |
| LLM API | OpenAI Chat Completion API |
| Speech-to-Text | Web Speech API + OpenAI Whisper (fallback) |
| Styling | Vanilla CSS with CSS Custom Properties |

## Quick Start

### Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd G:\ChatSpeech
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   # Copy the example file
   copy .env.example .env
   
   # Edit .env and add your OpenAI API key
   # OPENAI_API_KEY=sk-your-actual-key-here
   ```

3. **Start the development servers:**
   ```bash
   npm run dev
   ```
   
   This starts both:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3001

4. **Open your browser** and go to http://localhost:5173

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key (required) | - |
| `OPENAI_MODEL` | LLM model to use | `gpt-4o-mini` |
| `PORT` | Backend server port | `3001` |

### Changing the LLM Model

Edit your `.env` file:
```
OPENAI_MODEL=gpt-4o         # Most capable
OPENAI_MODEL=gpt-4o-mini    # Fast and affordable (default)
OPENAI_MODEL=gpt-4-turbo    # Best for complex tasks
OPENAI_MODEL=gpt-3.5-turbo  # Legacy, cheapest
```

### Speech-to-Text Configuration

By default, the app uses the **Web Speech API** (browser-native, free, no API key needed).

To switch to **server-side transcription** (OpenAI Whisper):

1. Open `src/hooks/useSpeechRecognition.ts`
2. Change line 22 from:
   ```typescript
   const USE_SERVER_TRANSCRIPTION = false;
   ```
   to:
   ```typescript
   const USE_SERVER_TRANSCRIPTION = true;
   ```

Server-side transcription is useful when:
- Your browser doesn't support Web Speech API
- You need more accurate transcription
- You want to transcribe non-English languages

## Project Structure

```
G:\ChatSpeech\
├── src/
│   ├── components/         # React UI components
│   │   ├── ChatWindow.tsx  # Main chat container
│   │   ├── MessageList.tsx # Message display area
│   │   ├── MessageBubble.tsx
│   │   ├── MessageInput.tsx
│   │   ├── MicButton.tsx   # Voice input button
│   │   └── Toast.tsx       # Notifications
│   ├── hooks/              # Custom React hooks
│   │   ├── useChat.ts      # Chat state management
│   │   ├── useSpeechRecognition.ts
│   │   └── useToast.ts
│   ├── services/
│   │   └── api.ts          # API client functions
│   ├── types/
│   │   └── index.ts        # TypeScript interfaces
│   ├── App.tsx
│   ├── App.css
│   └── index.css           # Global styles & design tokens
├── server/
│   ├── index.js            # Express server entry
│   ├── routes/
│   │   ├── chat.js         # POST /api/chat
│   │   └── transcribe.js   # POST /api/transcribe
│   └── middleware/
│       └── errorHandler.js
├── .env.example            # Environment template
├── package.json
├── vite.config.ts
└── README.md
```

## API Endpoints

### POST /api/chat

Send messages to the LLM and receive a response.

**Request:**
```json
{
  "messages": [
    { "role": "user", "content": "Hello!" },
    { "role": "assistant", "content": "Hi there! How can I help?" },
    { "role": "user", "content": "What's the weather like?" }
  ]
}
```

**Response:**
```json
{
  "message": {
    "role": "assistant",
    "content": "I don't have access to real-time weather data..."
  }
}
```

### POST /api/transcribe

Transcribe audio using OpenAI Whisper.

**Request:** `multipart/form-data` with `audio` file

**Response:**
```json
{
  "text": "This is the transcribed text."
}
```

## Customization

### Styling

Edit `src/index.css` to customize the design tokens:
- Colors (primary, background, text)
- Typography
- Spacing
- Border radius
- Shadows

### System Prompt

Edit `server/routes/chat.js` to change the AI assistant's behavior:
```javascript
const SYSTEM_PROMPT = `You are a helpful, friendly AI assistant...`;
```

## Troubleshooting

### "OpenAI API key not configured"
Make sure your `.env` file exists and contains a valid API key.

### Voice input not working
1. Ensure you've granted microphone permission
2. Try using Chrome or Edge (best Web Speech API support)
3. Enable server-side transcription as a fallback

### CORS errors
The Vite dev server proxies `/api` requests to the backend. Make sure both servers are running.

## License

MIT
