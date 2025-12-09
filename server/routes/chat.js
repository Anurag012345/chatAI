/**
 * Chat API Route
 * 
 * POST /api/chat
 * 
 * Request body:
 * {
 *   messages: [
 *     { role: "user" | "assistant" | "system", content: string }
 *   ]
 * }
 * 
 * Response:
 * {
 *   message: { role: "assistant", content: string }
 * }
 * 
 * Configuration:
 * - OPENAI_API_KEY: Your OpenAI API key (required)
 * - OPENAI_MODEL: The model to use (default: gpt-4o-mini)
 *   Other options: gpt-4o, gpt-4-turbo, gpt-3.5-turbo
 */

import { Router } from 'express';
import OpenAI from 'openai';

const router = Router();

// ============================================================================
// LLM Configuration
// ============================================================================
// To change the LLM model, set OPENAI_MODEL in your .env file
// Available models: gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo
const DEFAULT_MODEL = 'gpt-4o-mini';

// System prompt for the assistant
// Customize this to change the assistant's behavior
const SYSTEM_PROMPT = `You are a helpful, friendly AI assistant. Be concise but thorough in your responses. 
If you don't know something, say so honestly. Use markdown formatting when appropriate for 
better readability.`;

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

router.post('/', async (req, res, next) => {
    try {
        const { messages } = req.body;

        // Validate request
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({
                error: 'Invalid request: messages array is required'
            });
        }

        // Check for API key
        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({
                error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.'
            });
        }

        // Add system prompt if not present
        const messagesWithSystem = messages[0]?.role === 'system'
            ? messages
            : [{ role: 'system', content: SYSTEM_PROMPT }, ...messages];

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
            messages: messagesWithSystem,
            temperature: 0.7,
            max_tokens: 1024,
        });

        const assistantMessage = completion.choices[0]?.message;

        if (!assistantMessage) {
            throw new Error('No response received from OpenAI');
        }

        res.json({
            message: {
                role: 'assistant',
                content: assistantMessage.content,
            },
        });

    } catch (error) {
        // Handle OpenAI-specific errors
        if (error.code === 'insufficient_quota') {
            return res.status(402).json({
                error: 'OpenAI API quota exceeded. Please check your billing.'
            });
        }

        if (error.code === 'invalid_api_key') {
            return res.status(401).json({
                error: 'Invalid OpenAI API key. Please check your configuration.'
            });
        }

        next(error);
    }
});

export default router;
