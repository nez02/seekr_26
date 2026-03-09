# Setup Instructions

## Prerequisites

1. **Node.js** (v18 or higher)
2. **PostgreSQL** (v15 or higher)
3. **Ollama** - Install from [ollama.ai](https://ollama.ai)
4. **Clerk Account** - Sign up at [clerk.com](https://clerk.com)

## Installation Steps

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/REPO_NAME.git
cd REPO_NAME
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up PostgreSQL

```bash
# Install PostgreSQL (macOS)
brew install postgresql@15

# Start PostgreSQL service
brew services start postgresql@15

# Create database
createdb chatbot

# Run schema (tables will be auto-created on first run)
```

### 4. Set up Ollama

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama service
ollama serve

# Pull a model (in another terminal)
ollama pull qwen2.5-coder:1.5b
# or
ollama pull llama2
# or
ollama pull mistral
```

### 5. Set up Clerk Authentication

1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Enable Email/Password authentication
4. Copy your API keys

### 6. Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env.local

# Edit .env.local with your credentials
```

Update `.env.local` with:
- Your Clerk API keys
- Your PostgreSQL connection string
- Your Ollama model name

### 7. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application will automatically create these tables on first run:

- `threads` - Stores chat conversations
- `messages` - Stores individual messages

## Troubleshooting

### PostgreSQL Connection Issues

If you get connection errors, verify PostgreSQL is running:

```bash
brew services list | grep postgresql
```

### Ollama Not Responding

Make sure Ollama is running:

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# List installed models
ollama list
```

### Port Already in Use

If port 3000 is already in use:

```bash
# Run on a different port
PORT=3001 npm run dev
```

## Features

- 💬 Real-time streaming responses from local LLM
- 🎨 Markdown rendering with syntax highlighting
- 💾 Persistent chat history with PostgreSQL
- 🔐 Secure authentication with Clerk
- 🧠 Conversation context management
- 🎯 100% local LLM inference (no data sent to external APIs)
- 📱 Responsive design with dark mode

## Tech Stack

- **Frontend:** Next.js 14, React, TailwindCSS
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL
- **Authentication:** Clerk
- **LLM:** Ollama (local)
- **Styling:** TailwindCSS

## License

MIT
