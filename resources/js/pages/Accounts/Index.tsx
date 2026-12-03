import { ButtonLink, Card, DeleteButton, buttonClass } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { money } from '@/lib/format';
import type { AccountBalance } from '@/lib/types';
import { Link } from '@inertiajs/react';

export default function AccountsIndex({ accounts }: { accounts: AccountBalance[] }) {
    return (
        <AppLayout title="Kas" actions={<ButtonLink href="/accounts/create">+ Tambah Kas</ButtonLink>}>
            <Card>
                {accounts.length === 0 ? (
                    <p className="text-sm text-gray-500">
                        Belum ada kas. Tambahkan kas seperti "Kas Tunai" atau "Rekening Bank".
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left text-gray-500">
                                <tr>
                                    <th className="pb-2 font-medium">Nama</th>
                                    <th className="pb-2 text-right font-medium">Saldo awal</th>
                                    <th className="pb-2 text-right font-medium">Saldo saat ini</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody className="stagger">
                                {accounts.map((a) => (
                                    <tr key={a.id} className="border-t border-gray-100">
                                        <td className="py-3">
                                            <Link
                                                href={`/transactions?account_id=${a.id}`}
                                                className="font-medium hover:underline"
                                            >
                                                {a.name}
                                            </Link>
                                            {a.description && (
                                                <div className="text-xs text-gray-500">{a.description}</div>
                                            )}
                                        </td>
                                        <td className="py-3 text-right text-gray-500">{money(a.opening_balance)}</td>
                                        <td
                                            className={`py-3 text-right font-semibold ${a.balance < 0 ? 'text-red-700' : ''}`}
                                        >
                                            {money(a.balance)}
                                        </td>
                                        <td className="py-3 text-right whitespace-nowrap">
                                            <Link href={`/accounts/${a.id}/edit`} className={buttonClass('secondary')}>
                                                Edit
                                            </Link>{' '}
                                            <DeleteButton
                                                href={`/accounts/${a.id}`}
                                                title="Hapus kas?"
                                                confirm={`Kas "${a.name}" akan dihapus permanen.`}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </AppLayout>
    );
}
