import { useState, useCallback } from 'react';
import { Toast } from '../types';

/**
 * Generate a unique ID for toasts.
 */
function generateId(): string {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Custom hook for managing toast notifications.
 */
export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    /**
     * Show a new toast notification.
     * @param message - The message to display
     * @param type - The type of toast (error, success, info)
     * @param duration - How long to show the toast (ms), default 5000
     */
    const showToast = useCallback((
        message: string,
        type: Toast['type'] = 'info',
        duration: number = 5000
    ) => {
        const id = generateId();
        const toast: Toast = { id, message, type };

        setToasts((prev) => [...prev, toast]);

        // Auto-remove after duration
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);

        return id;
    }, []);

    /**
     * Remove a specific toast by ID.
     */
    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    /**
     * Clear all toasts.
     */
    const clearToasts = useCallback(() => {
        setToasts([]);
    }, []);

    return {
        toasts,
        showToast,
        removeToast,
        clearToasts,
    };
}
