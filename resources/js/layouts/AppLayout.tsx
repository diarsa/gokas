import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

const nav = [
    { href: '/', label: 'Dashboard' },
    { href: '/transactions', label: 'Transaksi' },
    { href: '/accounts', label: 'Kas' },
    { href: '/categories', label: 'Kategori' },
];

export default function AppLayout({
    title,
    actions,
    children,
}: {
    title: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const page = usePage();
    const { toast, error } = page.flash as { toast?: unknown; error?: unknown };
    const [message, setMessage] = useState<{ text: string; ok: boolean; leaving?: boolean } | null>(null);

    useEffect(() => {
        if (typeof toast === 'string') setMessage({ text: toast, ok: true });
        else if (typeof error === 'string') setMessage({ text: error, ok: false });
        else return;
        const leave = setTimeout(() => setMessage((m) => m && { ...m, leaving: true }), 3200);
        const remove = setTimeout(() => setMessage(null), 3500);
        return () => {
            clearTimeout(leave);
            clearTimeout(remove);
        };
    }, [toast, error]);

    const isActive = (href: string) => (href === '/' ? page.url === '/' : page.url.startsWith(href));

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            <Head title={title} />
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
                    <Link href="/" className="text-lg font-semibold text-emerald-700">
                        GoKas-Dummy
                    </Link>
                    <nav className="flex gap-1 overflow-x-auto">
                        {nav.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition-colors duration-200 ${
                                    isActive(item.href)
                                        ? 'bg-emerald-50 font-medium text-emerald-700'
                                        : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            <main key={page.component} className="mx-auto max-w-6xl animate-rise px-4 py-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold">{title}</h1>
                    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
                </div>
                {children}
            </main>

            {message && (
                <div
                    role="status"
                    className={`fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${
                        message.leaving ? 'animate-toast-out' : 'animate-toast-in'
                    } ${message.ok ? 'bg-emerald-600' : 'bg-red-600'}`}
                >
                    <span>{message.ok ? '✓' : '!'}</span>
                    {message.text}
                </div>
            )}
        </div>
    );
}
