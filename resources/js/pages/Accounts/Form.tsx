import { ButtonLink, Card, Field, buttonClass, inputClass } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Account } from '@/lib/types';
import { Form } from '@inertiajs/react';

export default function AccountForm({ account }: { account: Account | null }) {
    return (
        <AppLayout title={account ? 'Edit Kas' : 'Tambah Kas'}>
            <Card className="max-w-lg">
                <Form
                    action={account ? `/accounts/${account.id}` : '/accounts'}
                    method={account ? 'put' : 'post'}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <Field label="Nama kas" error={errors.name}>
                                <input name="name" defaultValue={account?.name} className={inputClass} autoFocus />
                            </Field>
                            <Field label="Keterangan (opsional)" error={errors.description}>
                                <input
                                    name="description"
                                    defaultValue={account?.description ?? ''}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Saldo awal (Rp)" error={errors.opening_balance}>
                                <input
                                    name="opening_balance"
                                    type="number"
                                    min={0}
                                    step={1}
                                    defaultValue={account?.opening_balance ?? 0}
                                    className={inputClass}
                                />
                            </Field>
                            <div className="flex gap-2">
                                <button type="submit" disabled={processing} className={buttonClass('primary')}>
                                    Simpan
                                </button>
                                <ButtonLink href="/accounts" variant="secondary">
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
