# VoiceFirst India

**A Voice-First Learning Assistant for Indian Students**

VoiceFirst India is a prototype designed to make learning easier through voice. Students can speak, convert speech into text, generate study notes, summarize content, and practice with quizzes.

## Features

- Voice-to-text transcription
- Hindi and English speech input
- Smart Notes generation
- Text summarization
- Quiz generation and scoring
- Text-to-speech
- Saved notes using browser local storage
- Simple student-friendly interface

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- Web Speech API
- Docker

## Run Locally

```bash
npm install
npm run dev
```

## Run with Docker

```bash
docker compose up --build
```

Open: http://localhost:3000

## Requirements

- Node.js
- Docker Desktop (for Docker setup)
- A modern browser such as Google Chrome

Microphone access may require browser permission. Speech recognition availability depends on browser support and internet connectivity.

## Prototype Limitations

Some learning features use prototype logic and do not require external AI API keys. This version is an early prototype, not a complete production AI platform.

## Project

GitHub: https://github.com/rakesh8440/voicefirst-india