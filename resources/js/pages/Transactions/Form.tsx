import { ButtonLink, Card, Field, buttonClass, inputClass } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { typeLabels } from '@/lib/format';
import type { Account, Category, Transaction, TransactionType } from '@/lib/types';
import { Form } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    transaction: Transaction | null;
    accounts: Account[];
    categories: Category[];
    today: string;
}

export default function TransactionForm({ transaction, accounts, categories, today }: Props) {
    const initialType = (transaction?.type ??
        new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search).get('type') ??
        'out') as TransactionType;
    const [type, setType] = useState<TransactionType>(
        ['in', 'out', 'transfer'].includes(initialType) ? initialType : 'out',
    );
    const isTransfer = type === 'transfer';

    if (accounts.length === 0) {
        return (
            <AppLayout title="Transaksi Baru">
                <Card className="max-w-lg">
                    <p className="text-sm text-gray-600">Buat minimal satu kas terlebih dahulu.</p>
                    <ButtonLink href="/accounts/create" className="mt-4">
                        + Tambah Kas
                    </ButtonLink>
                </Card>
            </AppLayout>
        );
    }

    return (
        <AppLayout title={transaction ? 'Edit Transaksi' : 'Transaksi Baru'}>
            <Card className="max-w-xl">
                <Form
                    action={transaction ? `/transactions/${transaction.id}` : '/transactions'}
                    method={transaction ? 'put' : 'post'}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid grid-cols-3 gap-2">
                                {(['in', 'out', 'transfer'] as const).map((t) => (
                                    <label
                                        key={t}
                                        className={`cursor-pointer rounded-md border px-3 py-2 text-center text-sm transition-all duration-200 active:scale-95 ${
                                            type === t
                                                ? 'border-emerald-600 bg-emerald-50 font-medium text-emerald-700'
                                                : 'border-gray-300 text-gray-600'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="type"
                                            value={t}
                                            checked={type === t}
                                            onChange={() => setType(t)}
                                            className="sr-only"
                                        />
                                        {typeLabels[t]}
                                    </label>
                                ))}
                            </div>
                            {errors.type && <p className="text-sm text-red-600">{errors.type}</p>}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label={isTransfer ? 'Dari kas' : 'Kas'} error={errors.account_id}>
                                    <select
                                        name="account_id"
                                        defaultValue={transaction?.account_id ?? accounts[0].id}
                                        className={inputClass}
                                    >
                                        {accounts.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.name}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                {isTransfer ? (
                                    <Field label="Ke kas" error={errors.to_account_id}>
                                        <select
                                            key="to"
                                            name="to_account_id"
                                            defaultValue={transaction?.to_account_id ?? accounts[1]?.id ?? ''}
                                            className={inputClass}
                                        >
                                            <option value="">— pilih kas tujuan —</option>
                                            {accounts.map((a) => (
                                                <option key={a.id} value={a.id}>
                                                    {a.name}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                ) : (
                                    <Field label="Kategori" error={errors.category_id}>
                                        <select
                                            key={`category-${type}`}
                                            name="category_id"
                                            defaultValue={
                                                transaction?.type === type ? (transaction.category_id ?? '') : ''
                                            }
                                            className={inputClass}
                                        >
                                            <option value="">— tanpa kategori —</option>
                                            {categories
                                                .filter((c) => c.type === type)
                                                .map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </Field>
                                )}

                                <Field label="Jumlah (Rp)" error={errors.amount}>
                                    <input
                                        name="amount"
                                        type="number"
                                        min={1}
                                        step={1}
                                        defaultValue={transaction?.amount}
                                        className={inputClass}
                                        autoFocus
                                    />
                                </Field>

                                <Field label="Tanggal" error={errors.transacted_on}>
                                    <input
                                        name="transacted_on"
                                        type="date"
                                        defaultValue={transaction?.transacted_on ?? today}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <Field label="Keterangan (opsional)" error={errors.description}>
                                <input
                                    name="description"
                                    defaultValue={transaction?.description ?? ''}
                                    className={inputClass}
                                />
                            </Field>

                            <div className="flex gap-2">
                                <button type="submit" disabled={processing} className={buttonClass('primary')}>
                                    Simpan
                                </button>
                                <ButtonLink href="/transactions" variant="secondary">
                                    Batal
                                </ButtonLink>
                            </div>
                        </>
                    )}
                </Form>
            </Card>
        </AppLayout>
    );
}
