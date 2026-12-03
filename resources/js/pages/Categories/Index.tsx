import { Card, DeleteButton, Field, buttonClass, inputClass } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Category } from '@/lib/types';
import { Form, Link } from '@inertiajs/react';

export default function CategoriesIndex({ categories }: { categories: Category[] }) {
    return (
        <AppLayout title="Kategori">
            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <h2 className="mb-3 font-semibold">Tambah kategori</h2>
                    <Form action="/categories" method="post" resetOnSuccess className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <Field label="Nama" error={errors.name}>
                                    <input name="name" className={inputClass} />
                                </Field>
                                <Field label="Jenis" error={errors.type}>
                                    <select name="type" defaultValue="out" className={inputClass}>
                                        <option value="in">Uang Masuk</option>
                                        <option value="out">Uang Keluar</option>
                                    </select>
                                </Field>
                                <button type="submit" disabled={processing} className={buttonClass('primary')}>
                                    Tambah
                                </button>
                            </>
                        )}
                    </Form>
                </Card>

                <Card className="md:col-span-2">
                    {categories.length === 0 ? (
                        <p className="text-sm text-gray-500">Belum ada kategori.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <tbody className="stagger">
                                {categories.map((c) => (
                                    <tr key={c.id} className="border-t border-gray-100 first:border-0">
                                        <td className="py-3 font-medium">{c.name}</td>
                                        <td className="py-3">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    c.type === 'in'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-red-50 text-red-700'
                                                }`}
                                            >
                                                {c.type === 'in' ? 'Masuk' : 'Keluar'}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right whitespace-nowrap">
                                            <Link
                                                href={`/categories/${c.id}/edit`}
                                                className={buttonClass('secondary')}
                                            >
                                                Edit
                                            </Link>{' '}
                                            <DeleteButton
                                                href={`/categories/${c.id}`}
                                                title="Hapus kategori?"
                                                confirm={`Kategori "${c.name}" akan dihapus permanen.`}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
