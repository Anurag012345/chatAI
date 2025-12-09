import { useState, useCallback } from 'react';
import { Message } from '../types';
import { sendChatMessage } from '../services/api';

/**
 * Generate a unique ID for messages.
 */
function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Custom hook for managing chat state and interactions.
 * 
 * Handles:
 * - Message history
 * - Sending messages to the LLM API
 * - Loading states
 * - Error handling
 */
export function useChat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Send a user message and get the assistant's response.
     */
    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim() || isLoading) return;

        // Clear any previous error
        setError(null);

        // Add user message immediately
        const userMessage: Message = {
            id: generateId(),
            role: 'user',
            content: content.trim(),
            timestamp: new Date(),
        };

        // Add loading placeholder for assistant
        const loadingMessage: Message = {
            id: generateId(),
            role: 'assistant',
            content: '',
            timestamp: new Date(),
            isLoading: true,
        };

        setMessages((prev) => [...prev, userMessage, loadingMessage]);
        setIsLoading(true);

        try {
            // Build message history for API (excluding loading message)
            const messageHistory = [...messages, userMessage].map((msg) => ({
                role: msg.role,
                content: msg.content,
            }));

            // Call the API
            const response = await sendChatMessage(messageHistory);

            // Replace loading message with actual response
            const assistantMessage: Message = {
                id: loadingMessage.id,
                role: 'assistant',
                content: response.content,
                timestamp: new Date(),
            };

            setMessages((prev) =>
                prev.map((msg) => (msg.id === loadingMessage.id ? assistantMessage : msg))
            );
        } catch (err) {
            // Remove loading message on error
            setMessages((prev) => prev.filter((msg) => msg.id !== loadingMessage.id));
            setError(err instanceof Error ? err.message : 'Failed to send message');
        } finally {
            setIsLoading(false);
        }
    }, [messages, isLoading]);

    /**
     * Clear the chat history.
     */
    const clearChat = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    /**
     * Clear the current error.
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        messages,
        isLoading,
        error,
        sendMessage,
        clearChat,
        clearError,
    };
}
