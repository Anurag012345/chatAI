// Type definitions for the Write Chat application

/**
 * Represents a chat message.
 */
export interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    isLoading?: boolean;
}

/**
 * Chat API request payload.
 */
export interface ChatRequest {
    messages: Array<{
        role: 'user' | 'assistant' | 'system';
        content: string;
    }>;
}

/**
 * Chat API response.
 */
export interface ChatResponse {
    message: {
        role: 'assistant';
        content: string;
    };
}

/**
 * Transcription API response.
 */
export interface TranscribeResponse {
    text: string;
}

/**
 * Speech recognition state.
 */
export interface SpeechRecognitionState {
    isSupported: boolean;
    isListening: boolean;
    isProcessing: boolean;
    error: string | null;
    transcript: string;
}

/**
 * Toast notification types.
 */
export interface Toast {
    id: string;
    message: string;
    type: 'error' | 'success' | 'info';
}
