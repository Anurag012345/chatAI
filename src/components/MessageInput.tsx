import React, { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import { MicButton } from './MicButton';
import './MessageInput.css';

interface MessageInputProps {
    onSend: (message: string) => void;
    onMicClick: () => void;
    isLoading: boolean;
    isMicListening: boolean;
    isMicProcessing: boolean;
    isMicSupported: boolean;
    transcribedText: string;
    onTranscriptUsed: () => void;
}

/**
 * Message input component with textarea, send button, and microphone button.
 * 
 * Features:
 * - Multiline text input
 * - Enter to send (Shift+Enter for newline)
 * - Auto-resize textarea
 * - Voice input integration
 */
export function MessageInput({
    onSend,
    onMicClick,
    isLoading,
    isMicListening,
    isMicProcessing,
    isMicSupported,
    transcribedText,
    onTranscriptUsed,
}: MessageInputProps) {
    const [message, setMessage] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Update message when transcription is received
    useEffect(() => {
        if (transcribedText) {
            setMessage((prev) => {
                // Append transcribed text to existing message
                const newMessage = prev ? `${prev} ${transcribedText}` : transcribedText;
                return newMessage;
            });
            onTranscriptUsed();

            // Focus the textarea
            textareaRef.current?.focus();
        }
    }, [transcribedText, onTranscriptUsed]);

    // Auto-resize textarea
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
        }
    }, [message]);

    const handleSubmit = () => {
        const trimmedMessage = message.trim();
        if (trimmedMessage && !isLoading) {
            onSend(trimmedMessage);
            setMessage('');

            // Reset textarea height
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
    };

    const canSend = message.trim().length > 0 && !isLoading;

    return (
        <div className="message-input">
            <div className="message-input__container">
                <textarea
                    ref={textareaRef}
                    className="message-input__textarea"
                    placeholder="Type a message..."
                    value={message}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                    rows={1}
                />
                <div className="message-input__actions">
                    <MicButton
                        isListening={isMicListening}
                        isProcessing={isMicProcessing}
                        isSupported={isMicSupported}
                        onClick={onMicClick}
                        disabled={isLoading}
                    />
                    <button
                        type="button"
                        className="message-input__send"
                        onClick={handleSubmit}
                        disabled={!canSend}
                        title="Send message"
                        aria-label="Send message"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                    </button>
                </div>
            </div>
            <p className="message-input__hint">
                Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for new line
            </p>
        </div>
    );
}
