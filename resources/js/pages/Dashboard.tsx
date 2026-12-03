import { Card, ButtonLink, TransactionRow } from '@/components/ui';
import { BalanceTrendChart, CashFlowChart } from '@/components/Charts';
import AppLayout from '@/layouts/AppLayout';
import { money, tanggal } from '@/lib/format';
import type { AccountBalance, Transaction } from '@/lib/types';
import { Link } from '@inertiajs/react';

interface Props {
    accounts: AccountBalance[];
    month: { start: string; end: string; in: number; out: number };
    byCategory: { name: string; type: 'in' | 'out'; total: number }[];
    recent: Transaction[];
    flow: { month: string; in: number; out: number }[];
    trend: { date: string; balance: number }[];
}

export default function Dashboard({ accounts, month, byCategory, recent, flow, trend }: Props) {
    const total = accounts.reduce((sum, a) => sum + a.balance, 0);
    const maxCategory = Math.max(1, ...byCategory.map((c) => c.total));

    return (
        <AppLayout
            title="Dashboard"
            actions={
                <>
                    <ButtonLink href="/transactions/create?type=in">+ Uang Masuk</ButtonLink>
                    <ButtonLink href="/transactions/create?type=out" variant="secondary">
                        − Uang Keluar
                    </ButtonLink>
                    <ButtonLink href="/transactions/create?type=transfer" variant="secondary">
                        ⇄ Transfer
                    </ButtonLink>
                </>
            }
        >
            <div className="stagger grid gap-4 sm:grid-cols-3">
                <Card>
                    <div className="text-sm text-gray-500">Total saldo semua kas</div>
                    <div className="mt-1 text-2xl font-semibold">{money(total)}</div>
                </Card>
                <Card>
                    <div className="text-sm text-gray-500">Masuk bulan ini</div>
                    <div className="mt-1 text-2xl font-semibold text-emerald-700">{money(month.in)}</div>
                    <div className="text-xs text-gray-400">
                        {tanggal(month.start)} – {tanggal(month.end)}
                    </div>
                </Card>
                <Card>
                    <div className="text-sm text-gray-500">Keluar bulan ini</div>
                    <div className="mt-1 text-2xl font-semibold text-red-700">{money(month.out)}</div>
                    <div className="text-xs text-gray-400">Selisih: {money(month.in - month.out)}</div>
                </Card>
            </div>

            <div className="stagger mt-6 grid gap-6 lg:grid-cols-2">
                <Card>
                    <h2 className="font-semibold">Arus kas 6 bulan terakhir</h2>
                    <p className="mb-3 text-xs text-gray-500">Uang masuk dan keluar per bulan (tanpa transfer)</p>
                    <CashFlowChart data={flow} />
                </Card>
                <Card>
                    <h2 className="font-semibold">Total saldo 30 hari terakhir</h2>
                    <p className="mb-3 text-xs text-gray-500">Gabungan saldo semua kas di akhir setiap hari</p>
                    <BalanceTrendChart data={trend} />
                </Card>
            </div>

            <div className="stagger mt-6 grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-1">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="font-semibold">Saldo per kas</h2>
                        <Link href="/accounts" className="text-sm text-emerald-700 hover:underline">
                            Kelola
                        </Link>
                    </div>
                    {accounts.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            Belum ada kas.{' '}
                            <Link href="/accounts/create" className="text-emerald-700 underline">
                                Buat kas pertama
                            </Link>
                        </p>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {accounts.map((a) => (
                                <li key={a.id} className="flex items-center justify-between py-2">
                                    <Link href={`/transactions?account_id=${a.id}`} className="text-sm hover:underline">
                                        {a.name}
                                    </Link>
                                    <span className={`text-sm font-medium ${a.balance < 0 ? 'text-red-700' : ''}`}>
                                        {money(a.balance)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}

                    <h2 className="mt-6 mb-3 font-semibold">Per kategori (bulan ini)</h2>
                    {byCategory.length === 0 ? (
                        <p className="text-sm text-gray-500">Belum ada transaksi bulan ini.</p>
                    ) : (
                        <ul className="space-y-2">
                            {byCategory.map((c) => (
                                <li key={`${c.type}-${c.name}`}>
                                    <div className="flex justify-between text-sm">
                                        <span>{c.name}</span>
                                        <span className="font-medium text-gray-900">{money(c.total)}</span>
                                    </div>
                                    <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                                        <div
                                            className={`h-1.5 origin-left animate-grow-x rounded-full ${c.type === 'in' ? 'bg-(--series-1)' : 'bg-(--series-2)'}`}
                                            style={{ width: `${(c.total / maxCategory) * 100}%` }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card className="lg:col-span-2">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="font-semibold">Transaksi terakhir</h2>
                        <Link href="/transactions" className="text-sm text-emerald-700 hover:underline">
                            Lihat semua
                        </Link>
                    </div>
                    {recent.length === 0 ? (
                        <p className="text-sm text-gray-500">Belum ada transaksi.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <tbody className="stagger">
                                    {recent.map((t) => (
                                        <TransactionRow key={t.id} transaction={t} />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
