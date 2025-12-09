import React from 'react';
import { Toast as ToastType } from '../types';
import './Toast.css';

interface ToastProps {
    toast: ToastType;
    onDismiss: (id: string) => void;
}

/**
 * Individual toast notification component.
 */
export function Toast({ toast, onDismiss }: ToastProps) {
    return (
        <div className={`toast toast--${toast.type}`} role="alert">
            <div className="toast__icon">
                {toast.type === 'error' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                )}
                {toast.type === 'success' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M9 12l2 2 4-4" />
                    </svg>
                )}
                {toast.type === 'info' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="16" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                )}
            </div>
            <p className="toast__message">{toast.message}</p>
            <button
                className="toast__dismiss"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>
        </div>
    );
}

interface ToastContainerProps {
    toasts: ToastType[];
    onDismiss: (id: string) => void;
}

/**
 * Container for all toast notifications.
 */
export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
    if (toasts.length === 0) return null;

    return (
        <div className="toast-container" aria-live="polite">
            {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
            ))}
        </div>
    );
}
