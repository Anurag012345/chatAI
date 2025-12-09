import { useState, useCallback, useRef, useEffect } from 'react';
import { transcribeAudio } from '../services/api';

// ============================================================================
// Speech Recognition Configuration
// ============================================================================
// 
// This hook supports two modes of speech-to-text:
// 
// 1. WEB SPEECH API (Default, Browser-based)
//    - Uses the native browser Speech Recognition API
//    - Works in Chrome, Edge, Safari, and some other browsers
//    - No API key required, completely free
//    - Set USE_SERVER_TRANSCRIPTION = false
// 
// 2. SERVER-SIDE TRANSCRIPTION (OpenAI Whisper)
//    - Records audio and sends to /api/transcribe
//    - Works in any browser that supports MediaRecorder
//    - Requires OpenAI API key on the server
//    - Set USE_SERVER_TRANSCRIPTION = true
// 
// To switch between modes, change the constant below:
const USE_SERVER_TRANSCRIPTION = false;

// Web Speech API types
interface SpeechRecognitionEvent {
    results: SpeechRecognitionResultList;
    resultIndex: number;
}

interface SpeechRecognitionResultList {
    length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    isFinal: boolean;
    length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
}

interface SpeechRecognitionErrorEvent {
    error: string;
    message?: string;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    abort(): void;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onend: (() => void) | null;
    onstart: (() => void) | null;
}

declare global {
    interface Window {
        SpeechRecognition?: new () => SpeechRecognition;
        webkitSpeechRecognition?: new () => SpeechRecognition;
    }
}

/**
 * Check if Web Speech API is supported in the current browser.
 */
function isSpeechRecognitionSupported(): boolean {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Check if MediaRecorder is supported (for server-side transcription).
 */
function isMediaRecorderSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
}

export interface UseSpeechRecognitionReturn {
    isSupported: boolean;
    isListening: boolean;
    isProcessing: boolean;
    error: string | null;
    transcript: string;
    startListening: () => void;
    stopListening: () => void;
    clearTranscript: () => void;
    clearError: () => void;
}

/**
 * Custom hook for speech recognition.
 * 
 * Supports both:
 * - Web Speech API (browser-native, no API key needed)
 * - Server-side transcription via OpenAI Whisper (fallback)
 */
export function useSpeechRecognition(): UseSpeechRecognitionReturn {
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [transcript, setTranscript] = useState('');

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    // Determine which method to use
    const useServerTranscription = USE_SERVER_TRANSCRIPTION || !isSpeechRecognitionSupported();
    const isSupported = useServerTranscription
        ? isMediaRecorderSupported()
        : isSpeechRecognitionSupported();

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
        };
    }, []);

    /**
     * Start listening using Web Speech API.
     */
    const startWebSpeechRecognition = useCallback(() => {
        const SpeechRecognitionImpl = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognitionImpl) {
            setError('Speech recognition is not supported in this browser');
            return;
        }

        const recognition = new SpeechRecognitionImpl();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
            setError(null);
        };

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript;
                } else {
                    interimTranscript += result[0].transcript;
                }
            }

            setTranscript(finalTranscript || interimTranscript);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            setIsListening(false);

            switch (event.error) {
                case 'not-allowed':
                    setError('Microphone permission denied. Please allow microphone access.');
                    break;
                case 'no-speech':
                    setError('No speech detected. Please try again.');
                    break;
                case 'network':
                    setError('Network error occurred. Please check your connection.');
                    break;
                case 'aborted':
                    // User cancelled - not an error
                    break;
                default:
                    setError(`Speech recognition error: ${event.error}`);
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
    }, []);

    /**
     * Start recording using MediaRecorder for server-side transcription.
     */
    const startMediaRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm',
            });

            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                // Stop all tracks
                stream.getTracks().forEach((track) => track.stop());

                if (audioChunksRef.current.length > 0) {
                    setIsProcessing(true);
                    try {
                        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                        const transcribedText = await transcribeAudio(audioBlob);
                        setTranscript(transcribedText);
                    } catch (err) {
                        setError(err instanceof Error ? err.message : 'Transcription failed');
                    } finally {
                        setIsProcessing(false);
                    }
                }
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsListening(true);
            setError(null);
        } catch (err) {
            if (err instanceof Error) {
                if (err.name === 'NotAllowedError') {
                    setError('Microphone permission denied. Please allow microphone access.');
                } else {
                    setError(`Failed to access microphone: ${err.message}`);
                }
            }
        }
    }, []);

    /**
     * Start listening for speech input.
     */
    const startListening = useCallback(() => {
        if (!isSupported) {
            setError('Speech recognition is not supported in this browser');
            return;
        }

        if (isListening || isProcessing) return;

        setTranscript('');
        setError(null);

        if (useServerTranscription) {
            startMediaRecording();
        } else {
            startWebSpeechRecognition();
        }
    }, [isSupported, isListening, isProcessing, useServerTranscription, startMediaRecording, startWebSpeechRecognition]);

    /**
     * Stop listening and process the result.
     */
    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        setIsListening(false);
    }, []);

    /**
     * Clear the current transcript.
     */
    const clearTranscript = useCallback(() => {
        setTranscript('');
    }, []);

    /**
     * Clear the current error.
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        isSupported,
        isListening,
        isProcessing,
        error,
        transcript,
        startListening,
        stopListening,
        clearTranscript,
        clearError,
    };
}
