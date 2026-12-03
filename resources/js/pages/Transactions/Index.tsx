import { ButtonLink, Card, DeleteButton, TransactionRow, buttonClass, inputClass } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { money } from '@/lib/format';
import type { Account, Paginated, Transaction } from '@/lib/types';
import { Form, Link } from '@inertiajs/react';

interface Props {
    transactions: Paginated<Transaction>;
    accounts: Account[];
    filters: { type: string; account_id: number | null; from: string | null; to: string | null; q: string };
    summary: { in: number; out: number };
}

export default function TransactionsIndex({ transactions, accounts, filters, summary }: Props) {
    return (
        <AppLayout title="Transaksi" actions={<ButtonLink href="/transactions/create">+ Transaksi Baru</ButtonLink>}>
            <Card className="mb-4">
                <Form action="/transactions" method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                    <input
                        name="q"
                        defaultValue={filters.q}
                        placeholder="Cari keterangan…"
                        className={`${inputClass} lg:col-span-2`}
                    />
                    <select name="type" defaultValue={filters.type} className={inputClass}>
                        <option value="">Semua jenis</option>
                        <option value="in">Uang Masuk</option>
                        <option value="out">Uang Keluar</option>
                        <option value="transfer">Transfer</option>
                    </select>
                    <select name="account_id" defaultValue={filters.account_id ?? ''} className={inputClass}>
                        <option value="">Semua kas</option>
                        {accounts.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.name}
                            </option>
                        ))}
                    </select>
                    <input
                        name="from"
                        type="date"
                        defaultValue={filters.from ?? ''}
                        className={inputClass}
                        aria-label="Dari tanggal"
                    />
                    <input
                        name="to"
                        type="date"
                        defaultValue={filters.to ?? ''}
                        className={inputClass}
                        aria-label="Sampai tanggal"
                    />
                    <div className="flex gap-2 lg:col-span-6">
                        <button type="submit" className={buttonClass('primary')}>
                            Filter
                        </button>
                        <Link href="/transactions" className={buttonClass('secondary')}>
                            Reset
                        </Link>
                    </div>
                </Form>
            </Card>

            <div className="stagger mb-4 grid gap-4 sm:grid-cols-3">
                <Card>
                    <div className="text-sm text-gray-500">Total masuk</div>
                    <div className="text-xl font-semibold text-emerald-700">{money(summary.in)}</div>
                </Card>
                <Card>
                    <div className="text-sm text-gray-500">Total keluar</div>
                    <div className="text-xl font-semibold text-red-700">{money(summary.out)}</div>
                </Card>
                <Card>
                    <div className="text-sm text-gray-500">Selisih</div>
                    <div className="text-xl font-semibold">{money(summary.in - summary.out)}</div>
                </Card>
            </div>

            <Card>
                {transactions.data.length === 0 ? (
                    <p className="text-sm text-gray-500">Tidak ada transaksi.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <tbody className="stagger">
                                {transactions.data.map((t) => (
                                    <TransactionRow
                                        key={t.id}
                                        transaction={t}
                                        actions={
                                            <>
                                                <Link
                                                    href={`/transactions/${t.id}/edit`}
                                                    className={buttonClass('secondary')}
                                                >
                                                    Edit
                                                </Link>{' '}
                                                <DeleteButton
                                                    href={`/transactions/${t.id}`}
                                                    title="Hapus transaksi?"
                                                    confirm="Transaksi ini akan dihapus dan saldo kas akan dihitung ulang."
                                                />
                                            </>
                                        }
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {transactions.last_page > 1 && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="text-gray-500">
                            {transactions.from}–{transactions.to} dari {transactions.total}
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {transactions.links.map((link, i) =>
                                link.url ? (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        preserveScroll
                                        className={`rounded-md px-3 py-1 ${link.active ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={i}
                                        className="px-3 py-1 text-gray-400"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ),
                            )}
                        </div>
                    </div>
                )}
            </Card>
        </AppLayout>
    );
}
