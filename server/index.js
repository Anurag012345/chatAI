/**
 * Write Chat - Express Backend Server
 * 
 * This server provides two API endpoints:
 * 1. POST /api/chat - Send messages to the LLM and get responses
 * 2. POST /api/transcribe - Transcribe audio using OpenAI Whisper
 * 
 * Configuration:
 * - Set OPENAI_API_KEY in your .env file
 * - Optionally set OPENAI_MODEL (default: gpt-4o-mini)
 * - Optionally set PORT (default: 3001)
 */

import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import chatRouter from './routes/chat.js';
import transcribeRouter from './routes/transcribe.js';
import { errorHandler } from './middleware/errorHandler.js';

// Load environment variables
config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/chat', chatRouter);
app.use('/api/transcribe', transcribeRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Chat endpoint: POST http://localhost:${PORT}/api/chat`);
    console.log(`🎤 Transcribe endpoint: POST http://localhost:${PORT}/api/transcribe`);
});
