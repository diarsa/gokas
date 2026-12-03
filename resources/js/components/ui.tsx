import { Link, router } from '@inertiajs/react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import ConfirmDialog from '@/components/ConfirmDialog';
import { money, tanggal, typeLabels } from '@/lib/format';
import type { Transaction } from '@/lib/types';

export const inputClass =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <div
            className={`rounded-xl border border-gray-200 bg-white p-5 transition-shadow duration-300 hover:shadow-md ${className}`}
        >
            {children}
        </div>
    );
}

export function ButtonLink({
    variant = 'primary',
    className = '',
    ...props
}: ComponentProps<typeof Link> & { variant?: 'primary' | 'secondary' }) {
    return <Link {...props} className={`${buttonClass(variant)} ${className}`} />;
}

export function buttonClass(variant: 'primary' | 'secondary' | 'danger' = 'primary') {
    const base =
        'inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition duration-150 active:scale-95 disabled:opacity-50';
    return {
        primary: `${base} bg-emerald-600 text-white hover:bg-emerald-700`,
        secondary: `${base} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`,
        danger: `${base} text-red-600 hover:bg-red-50`,
    }[variant];
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">{label}</span>
            {children}
            {error && <span className="block animate-rise text-sm text-red-600">{error}</span>}
        </label>
    );
}

export function DeleteButton({
    href,
    title = 'Hapus data?',
    confirm,
    label = 'Hapus',
}: {
    href: string;
    title?: string;
    confirm: string;
    label?: string;
}) {
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const destroy = () =>
        router.delete(href, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setOpen(false);
            },
        });

    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={buttonClass('danger')}>
                {label}
            </button>
            <ConfirmDialog
                open={open}
                title={title}
                message={confirm}
                processing={processing}
                onConfirm={destroy}
                onClose={() => setOpen(false)}
            />
        </>
    );
}

const typeStyles = {
    in: 'bg-emerald-50 text-emerald-700',
    out: 'bg-red-50 text-red-700',
    transfer: 'bg-sky-50 text-sky-700',
};

export function TransactionRow({ transaction: t, actions }: { transaction: Transaction; actions?: ReactNode }) {
    const sign = t.type === 'in' ? '+' : t.type === 'out' ? '−' : '';
    return (
        <tr className="border-t border-gray-100 transition-colors hover:bg-gray-50">
            <td className="py-3 pr-3 text-sm whitespace-nowrap text-gray-500">{tanggal(t.transacted_on)}</td>
            <td className="py-3 pr-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeStyles[t.type]}`}>
                    {typeLabels[t.type]}
                </span>
            </td>
            <td className="py-3 pr-3 text-sm">
                <div className="font-medium">{t.description ?? (t.category?.name || typeLabels[t.type])}</div>
                <div className="text-xs text-gray-500">
                    {t.type === 'transfer' ? `${t.account?.name} → ${t.to_account?.name}` : t.account?.name}
                    {t.category && ` · ${t.category.name}`}
                </div>
            </td>
            <td
                className={`py-3 pr-3 text-right text-sm font-semibold whitespace-nowrap ${
                    t.type === 'in' ? 'text-emerald-700' : t.type === 'out' ? 'text-red-700' : 'text-sky-700'
                }`}
            >
                {sign} {money(t.amount)}
            </td>
            {actions && <td className="py-3 text-right whitespace-nowrap">{actions}</td>}
        </tr>
    );
}
