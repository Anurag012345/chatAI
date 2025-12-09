import { ChatRequest, ChatResponse, TranscribeResponse } from '../types';

// ============================================================================
// API Configuration
// ============================================================================
// The API base URL defaults to the current origin in production.
// In development, Vite proxies /api requests to the backend server.
const API_BASE_URL = '';

/**
 * Send a chat message to the LLM API.
 * 
 * @param messages - Array of messages in the conversation history
 * @returns The assistant's response message
 */
export async function sendChatMessage(
    messages: ChatRequest['messages']
): Promise<ChatResponse['message']> {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API error: ${response.status}`);
    }

    const data: ChatResponse = await response.json();
    return data.message;
}

/**
 * Transcribe audio using the server-side Whisper API.
 * This is a fallback for browsers that don't support Web Speech API.
 * 
 * @param audioBlob - Audio blob to transcribe
 * @returns Transcribed text
 */
export async function transcribeAudio(audioBlob: Blob): Promise<string> {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    const response = await fetch(`${API_BASE_URL}/api/transcribe`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Transcription error: ${response.status}`);
    }

    const data: TranscribeResponse = await response.json();
    return data.text;
}
