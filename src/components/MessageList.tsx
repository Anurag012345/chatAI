import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { MessageBubble } from './MessageBubble';
import './MessageList.css';

interface MessageListProps {
    messages: Message[];
}

/**
 * Scrollable container for chat messages.
 * Automatically scrolls to bottom when new messages arrive.
 */
export function MessageList({ messages }: MessageListProps) {
    const listRef = useRef<HTMLDivElement>(null);
    const lastMessageRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (lastMessageRef.current) {
            lastMessageRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    if (messages.length === 0) {
        return (
            <div className="message-list message-list--empty" ref={listRef}>
                <div className="message-list__empty-state">
                    <div className="message-list__empty-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4-.8L3 21l1.5-3.5C3.56 16.01 3 14.06 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <h3 className="message-list__empty-title">Start a conversation</h3>
                    <p className="message-list__empty-text">
                        Type a message or use the microphone to speak.
                        <br />
                        Your AI assistant is ready to help!
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="message-list" ref={listRef}>
            <div className="message-list__messages">
                {messages.map((message, index) => (
                    <div
                        key={message.id}
                        ref={index === messages.length - 1 ? lastMessageRef : null}
                    >
                        <MessageBubble message={message} />
                    </div>
                ))}
            </div>
        </div>
    );
}
