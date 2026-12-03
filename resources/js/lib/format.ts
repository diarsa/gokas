import type { TransactionType } from './types';

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export function money(amount: number): string {
    return rupiah.format(amount);
}

export function tanggal(value: string): string {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const typeLabels: Record<TransactionType, string> = {
    in: 'Uang Masuk',
    out: 'Uang Keluar',
    transfer: 'Transfer',
};
