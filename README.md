# AI Chatbot with Ollama

A ChatGPT-like interface powered by local LLM models using Ollama, built with Next.js.

## Features

- 💬 Real-time streaming responses
- 🎨 Markdown rendering with syntax highlighting
- 💾 Persistent chat history with Supabase
- 🔐 Authentication with Clerk
- 🧠 Conversation context management with LangChain
- 🎯 Local LLM inference with Ollama
- 📱 Responsive design
- 🌙 Dark mode support

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Ollama** - Install from [ollama.ai](https://ollama.ai)
3. **Supabase account** - Sign up at [supabase.com](https://supabase.com)
4. **Clerk account** - Sign up at [clerk.com](https://clerk.com)

## Setup

### 1. Install Ollama and Pull a Model

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama service
ollama serve

# Pull a model (in another terminal)
ollama pull llama2
# or try: ollama pull mistral, ollama pull codellama
```

### 2. Setup Supabase Database

Create two tables in your Supabase project:

```sql
-- Threads table
CREATE TABLE threads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  thread_id UUID REFERENCES threads(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX idx_threads_user_id ON threads(user_id);
CREATE INDEX idx_messages_thread_id ON messages(thread_id);
```

### 3. Setup Clerk Authentication

1. Create a new application in Clerk Dashboard
2. Enable Email/Password authentication
3. Copy your API keys

### 4. Install Dependencies

```bash
npm install
```

### 5. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Sign up or sign in with Clerk
2. Start a new chat
3. Type your message and press Send
4. Watch the AI respond in real-time
5. All chats are automatically saved

## Available Ollama Models

```bash
# List installed models
ollama list

# Pull more models
ollama pull mistral
ollama pull codellama
ollama pull llama2:13b
```

Change the model in `.env.local` by updating `OLLAMA_MODEL`.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── chat/route.js       # Streaming chat endpoint
│   │   └── threads/route.js    # Thread management
│   ├── chat/[id]/page.js       # Chat page
│   ├── sign-in/                # Clerk sign-in
│   ├── sign-up/                # Clerk sign-up
│   ├── layout.js               # Root layout
│   └── page.js                 # Home redirect
├── components/
│   ├── ChatInterface.js        # Main chat UI
│   ├── ChatMessage.js          # Message component
│   ├── Sidebar.js              # Thread sidebar
│   └── MarkdownRenderer.js     # Markdown with syntax highlighting
├── lib/
│   ├── supabase.js            # Supabase client & helpers
│   ├── langchain.js           # Context management
│   └── ollama.js              # Ollama API integration
└── .env.local                 # Environment variables
```

## Troubleshooting

### Ollama Connection Issues

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama
pkill ollama
ollama serve
```

### Database Issues

- Verify Supabase tables are created correctly
- Check Row Level Security (RLS) policies if enabled
- Ensure API keys are correct

### Authentication Issues

- Verify Clerk API keys
- Check that sign-in/sign-up URLs match your configuration

## Enhancements to Add

- [ ] Model selection dropdown
- [ ] Export chat as markdown
- [ ] Search through chat history
- [ ] Edit and regenerate messages
- [ ] Voice input
- [ ] Image upload support
- [ ] Custom system prompts
- [ ] Chat sharing
- [ ] Mobile app

## License

MIT
