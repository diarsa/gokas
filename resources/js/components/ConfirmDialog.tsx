import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface Props {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Ya, hapus',
    processing,
    onConfirm,
    onClose,
}: Props) {
    const [mounted, setMounted] = useState(open);
    const cancelRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (open) setMounted(true);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        cancelRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !processing && onClose();
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, processing, onClose]);

    if (!mounted) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
            onAnimationEnd={(e) => !open && e.target === e.currentTarget && setMounted(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
        >
            <div
                className={`absolute inset-0 bg-gray-900/40 backdrop-blur-sm ${open ? 'animate-fade-in' : 'animate-fade-out'}`}
                onClick={() => !processing && onClose()}
            />
            <div
                className={`relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ${open ? 'animate-pop-in' : 'animate-pop-out'}`}
                onAnimationEnd={(e) => {
                    e.stopPropagation();
                    if (!open) setMounted(false);
                }}
            >
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-6">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                        />
                    </svg>
                </div>
                <h2 id="confirm-title" className="mt-4 text-center text-lg font-semibold">
                    {title}
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">{message}</p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        disabled={processing}
                        onClick={onClose}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 active:scale-95 disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 active:scale-95 disabled:opacity-70"
                    >
                        {processing && (
                            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        )}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
