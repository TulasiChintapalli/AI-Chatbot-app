# 🤖 AI Chatbot Web Application

A full-stack AI chatbot web application built with **React (Vite)** on the frontend, **Node.js + Express** on the backend, a lightweight **JSON file** database for conversation storage, and Google's **Gemini API** for AI responses. The app remembers full conversation context, supports multiple saved conversations, Markdown + code rendering, dark mode, and more.

---

## 📖 Project Overview

This project is a ChatGPT-style chatbot where users can:
- Start new conversations and revisit old ones from a sidebar
- Chat with a Gemini-powered AI that remembers the full conversation history
- Enjoy a modern, responsive, animated chat UI with dark mode, Markdown rendering, and syntax-highlighted code blocks

All conversation data is persisted in a simple `conversations.json` file on the backend — no external database required.

---

## ✨ Features

### Frontend
- Clean, modern chat interface
- User messages aligned right, AI messages aligned left
- Rounded chat bubbles with smooth entrance animations
- Loading / typing indicator while the AI responds
- Auto-scroll to the latest message
- Fully responsive (mobile-friendly sidebar with overlay)
- "New Conversation" button
- Sidebar listing all previous conversations
- Open any previous conversation
- Delete any conversation
- Input auto-clears after sending

### Backend
- REST API built with Express
- Loads full message history per conversation and forwards it to Gemini for context-aware replies
- Persists user + AI messages to a JSON file
- Graceful error handling for invalid requests and Gemini API failures

### Bonus Features Implemented
- 🔍 Search previous conversations by title
- ⌨️ Typing indicator (animated dots)
- 🌙 Dark mode toggle (persisted in `localStorage`)
- 🏷️ Automatic conversation titles generated from the first user message
- 📋 Copy-to-clipboard button on AI responses
- 📝 Full Markdown rendering (GitHub-flavored Markdown via `remark-gfm`)
- 🎨 Syntax-highlighted code blocks (via `react-syntax-highlighter`)

> **Note on streaming:** The current implementation returns complete AI responses rather than token-by-token streaming, to keep the JSON-file storage model and error handling simple and reliable. See [Future Improvements](#-future-improvements) for notes on adding true streaming.

---

## 🛠️ Technologies Used

| Layer      | Technology                                   |
|------------|-----------------------------------------------|
| Frontend   | React 18, Vite, JavaScript, CSS3              |
| Backend    | Node.js, Express.js                           |
| Storage    | JSON file (`conversations.json`)              |
| AI Provider| Google Gemini API (`@google/generative-ai`)   |
| Markdown   | `react-markdown`, `remark-gfm`                |
| Code highlighting | `react-syntax-highlighter`             |
| HTTP client| `axios`                                       |

---

## 📁 Folder Structure

```
ai-chatbot-app/
├── backend/
│   ├── routes/
│   │   └── chatRoutes.js
│   ├── controllers/
│   │   └── chatController.js
│   ├── services/
│   │   ├── geminiService.js
│   │   └── storageService.js
│   ├── utils/
│   │   └── idGenerator.js
│   ├── data/
│   │   └── conversations.json
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── InputBox.jsx
│   │   │   └── TypingIndicator.jsx
│   │   ├── pages/
│   │   │   └── ChatPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- A [Gemini API key](https://aistudio.google.com/app/apikey) from Google AI Studio

### 1. Clone or extract the project
```bash
git clone <your-repo-url>
cd ai-chatbot-app
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

---

## 🔑 Environment Variable Setup

Inside `backend/`, create a `.env` file (you can copy `.env.example`):

```bash
cd backend
cp .env.example .env
```

Then edit `.env` and add your Gemini API key:

```
GEMINI_API_KEY=your_api_key_here
PORT=5000
```

---

## ▶️ Running the Project

### Run the backend
```bash
cd backend
npm run dev      # uses nodemon for auto-reload
# or
npm start
```
The backend will start on **http://localhost:5000**.

### Run the frontend
In a separate terminal:
```bash
cd frontend
npm run dev
```
The frontend will start on **http://localhost:5173** and proxy `/api` calls to the backend automatically (see `vite.config.js`).

Open **http://localhost:5173** in your browser to use the app.

---

## 🔌 API Endpoints

| Method | Endpoint                     | Description                                          |
|--------|-------------------------------|-------------------------------------------------------|
| POST   | `/api/chat`                  | Send a message; returns the AI's reply. Body: `{ message, conversationId }` (`conversationId` optional — omit to start a new conversation) |
| GET    | `/api/conversations`         | Get a summary list of all conversations               |
| GET    | `/api/conversations/:id`     | Get the full conversation (including all messages)    |
| DELETE | `/api/conversations/:id`     | Delete a conversation                                  |
| POST   | `/api/new-chat`              | Create a new, empty conversation                       |

### Example: `POST /api/chat`
**Request:**
```json
{
  "message": "What's the capital of France?",
  "conversationId": null
}
```
**Response:**
```json
{
  "conversationId": "a1b2c3d4-...",
  "title": "What's the capital of France?",
  "message": {
    "role": "assistant",
    "content": "The capital of France is Paris.",
    "timestamp": "2026-07-13T10:00:00.000Z"
  }
}
```

---

## 🗄️ Storage Format

Each conversation stored in `backend/data/conversations.json` looks like this:

```json
{
  "id": "a1b2c3d4-...",
  "title": "What's the capital of France?",
  "createdAt": "2026-07-13T10:00:00.000Z",
  "updatedAt": "2026-07-13T10:00:05.000Z",
  "messages": [
    { "role": "user", "content": "What's the capital of France?", "timestamp": "..." },
    { "role": "assistant", "content": "The capital of France is Paris.", "timestamp": "..." }
  ]
}
```

---

## 📸 Screenshots

> _Add screenshots of the app here after running it locally._

- `screenshots/chat-light-mode.png`
- `screenshots/chat-dark-mode.png`
- `screenshots/sidebar-mobile.png`

---

## 🚀 Future Improvements

- True token-by-token streaming responses (Server-Sent Events or WebSockets)
- Migrate storage to a real database (MongoDB / PostgreSQL) for concurrent multi-user support
- User authentication and per-user conversation history
- Editable/regeneratable messages
- Export conversation as PDF / Markdown
- Rate limiting and request throttling on the backend
- Unit and integration tests (Jest + React Testing Library)

---

## 📄 License

This project is provided as-is for educational and personal use.
