/**
 * Transcribe API Route
 * 
 * POST /api/transcribe
 * 
 * Request: multipart/form-data with 'audio' file
 * 
 * Response:
 * {
 *   text: "transcribed text"
 * }
 * 
 * This endpoint uses OpenAI Whisper for speech-to-text.
 * It's used as a fallback for browsers that don't support Web Speech API.
 */

import { Router } from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import { Readable } from 'stream';
import fs from 'fs';
import path from 'path';
import os from 'os';

const router = Router();

// Configure multer for handling file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024, // 25MB max (Whisper limit)
    },
});

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

router.post('/', upload.single('audio'), async (req, res, next) => {
    let tempFilePath = null;

    try {
        // Check for API key
        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({
                error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.'
            });
        }

        // Validate file
        if (!req.file) {
            return res.status(400).json({
                error: 'No audio file provided'
            });
        }

        // Create a temporary file for the audio (Whisper requires a file)
        tempFilePath = path.join(os.tmpdir(), `whisper-${Date.now()}.webm`);
        fs.writeFileSync(tempFilePath, req.file.buffer);

        // Call OpenAI Whisper API
        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(tempFilePath),
            model: 'whisper-1',
            response_format: 'text',
        });

        res.json({
            text: transcription.trim(),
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
    } finally {
        // Clean up temporary file
        if (tempFilePath && fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
        }
    }
});

export default router;
