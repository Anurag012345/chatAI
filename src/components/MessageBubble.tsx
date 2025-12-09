import React from 'react';
import { Message } from '../types';
import './MessageBubble.css';

interface MessageBubbleProps {
    message: Message;
}

/**
 * Individual message bubble component.
 * 
 * - User messages: Right-aligned with accent color
 * - Assistant messages: Left-aligned with neutral color
 * - Loading state: Shows animated typing indicator
 */
export function MessageBubble({ message }: MessageBubbleProps) {
    const isUser = message.role === 'user';

    return (
        <div className={`message-bubble message-bubble--${message.role}`}>
            <div className="message-bubble__avatar">
                {isUser ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93s3.05-7.44 7-7.93v15.86zm2-15.86c1.03.13 2 .45 2.87.93H13v-.93zM13 7h5.24c.25.31.48.65.68 1H13V7zm0 3h6.74c.08.33.15.66.19 1H13v-1zm0 3h6.93c-.04.34-.11.67-.19 1H13v-1zm0 3h5.92c-.2.35-.43.69-.68 1H13v-1zm0 3h2.87c-.87.48-1.84.8-2.87.93V19z" />
                    </svg>
                )}
            </div>
            <div className="message-bubble__content">
                {message.isLoading ? (
                    <div className="message-bubble__loading">
                        <span className="message-bubble__loading-text">Assistant is thinking</span>
                        <span className="message-bubble__loading-dots">
                            <span>.</span>
                            <span>.</span>
                            <span>.</span>
                        </span>
                    </div>
                ) : (
                    <p className="message-bubble__text">{message.content}</p>
                )}
                <time className="message-bubble__time">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </time>
            </div>
        </div>
    );
}
