import React from 'react';
import './MicButton.css';

interface MicButtonProps {
    isListening: boolean;
    isProcessing: boolean;
    isSupported: boolean;
    onClick: () => void;
    disabled?: boolean;
}

/**
 * Microphone button for voice input.
 * 
 * States:
 * - Idle: Default state, ready to record
 * - Listening: Currently recording (pulsing animation)
 * - Processing: Transcribing audio (spinner)
 * - Disabled: Mic not supported or disabled
 */
export function MicButton({
    isListening,
    isProcessing,
    isSupported,
    onClick,
    disabled = false,
}: MicButtonProps) {
    const isDisabled = disabled || !isSupported || isProcessing;

    const getTitle = () => {
        if (!isSupported) return 'Voice input not supported in this browser';
        if (isProcessing) return 'Processing audio...';
        if (isListening) return 'Click to stop recording';
        return 'Click to start voice input';
    };

    return (
        <button
            type="button"
            className={`mic-button ${isListening ? 'mic-button--listening' : ''} ${isProcessing ? 'mic-button--processing' : ''}`}
            onClick={onClick}
            disabled={isDisabled}
            title={getTitle()}
            aria-label={getTitle()}
        >
            {isProcessing ? (
                <svg className="mic-button__spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
            )}
            {isListening && (
                <span className="mic-button__status">Listening...</span>
            )}
        </button>
    );
}
