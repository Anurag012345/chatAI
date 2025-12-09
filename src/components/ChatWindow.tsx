import React, { useEffect } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ToastContainer } from './Toast';
import { useChat } from '../hooks/useChat';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useToast } from '../hooks/useToast';
import './ChatWindow.css';

/**
 * Main chat window component.
 * 
 * Integrates all chat functionality:
 * - Message display and scrolling
 * - Message input
 * - Voice input with Web Speech API or server fallback
 * - Error notifications via toasts
 */
export function ChatWindow() {
    const {
        messages,
        isLoading,
        error: chatError,
        sendMessage,
        clearError: clearChatError
    } = useChat();

    const {
        isSupported: isMicSupported,
        isListening,
        isProcessing,
        error: micError,
        transcript,
        startListening,
        stopListening,
        clearTranscript,
        clearError: clearMicError,
    } = useSpeechRecognition();

    const { toasts, showToast, removeToast } = useToast();

    // Show toast when chat error occurs
    useEffect(() => {
        if (chatError) {
            showToast(chatError, 'error');
            clearChatError();
        }
    }, [chatError, showToast, clearChatError]);

    // Show toast when mic error occurs
    useEffect(() => {
        if (micError) {
            showToast(micError, 'error');
            clearMicError();
        }
    }, [micError, showToast, clearMicError]);

    const handleMicClick = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    return (
        <div className="chat-window">
            <header className="chat-window__header">
                <div className="chat-window__logo">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z" />
                        <path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z" />
                    </svg>
                </div>
                <h1 className="chat-window__title">Write Chat</h1>
                <span className="chat-window__subtitle">AI-powered assistant</span>
            </header>

            <MessageList messages={messages} />

            <MessageInput
                onSend={sendMessage}
                onMicClick={handleMicClick}
                isLoading={isLoading}
                isMicListening={isListening}
                isMicProcessing={isProcessing}
                isMicSupported={isMicSupported}
                transcribedText={transcript}
                onTranscriptUsed={clearTranscript}
            />

            <ToastContainer toasts={toasts} onDismiss={removeToast} />
        </div>
    );
}
