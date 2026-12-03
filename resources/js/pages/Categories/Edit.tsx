import { ButtonLink, Card, Field, buttonClass, inputClass } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Category } from '@/lib/types';
import { Form } from '@inertiajs/react';

export default function CategoryEdit({ category }: { category: Category }) {
    return (
        <AppLayout title="Edit Kategori">
            <Card className="max-w-lg">
                <Form action={`/categories/${category.id}`} method="put" className="space-y-4">
                    {({ errors, processing }) => (
                        <>
                            <Field label="Nama" error={errors.name}>
                                <input name="name" defaultValue={category.name} className={inputClass} />
                            </Field>
                            <Field label="Jenis" error={errors.type}>
                                <select name="type" defaultValue={category.type} className={inputClass}>
                                    <option value="in">Uang Masuk</option>
                                    <option value="out">Uang Keluar</option>
                                </select>
                            </Field>
                            <div className="flex gap-2">
                                <button type="submit" disabled={processing} className={buttonClass('primary')}>
                                    Simpan
                                </button>
                                <ButtonLink href="/categories" variant="secondary">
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
