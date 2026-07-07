'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getPujaByIdAction, upsertPujaAction } from '@/actions/pujas';
import { Button } from '@/components/ui/Button';
import styles from './edit.module.css';

// Handling params correctly in Next.js 15+ (async params)
export default function PujaEditPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id: pujaId } = use(params);

    const [formData, setFormData] = useState<{
        name: string;
        description: string;
        price: number;

        rating: number;
        imageId: string;
        details: { title: string; description: string }[];
    }>({
        name: '',
        description: '',
        price: 0,

        rating: 1,
        imageId: '',
        details: []
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (pujaId) {
            getPujaByIdAction(pujaId).then(data => {
                if (data) {
                    setFormData({
                        name: data.name,
                        description: data.description,
                        price: data.price,

                        rating: data.rating || 5,
                        imageId: data.imageId,
                        details: data.details || []
                    });
                }
            });
        }
    }, [pujaId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await upsertPujaAction({
                id: pujaId || undefined,
                ...formData,
                price: Number(formData.price)
            });
            router.push('/admin/pujas');
        } catch (error) {
            alert('Failed to save');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>{pujaId ? 'Edit Puja' : 'Add New Puja'}</h1>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.group}>
                    <label className={styles.label}>Name</label>
                    <input
                        className={styles.input}
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>

                <div className={styles.group}>
                    <label className={styles.label}>Description</label>
                    <textarea
                        className={styles.textarea}
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        required
                        rows={4}
                    />
                </div>

                <div className={styles.row}>
                    <div className={styles.group}>
                        <label className={styles.label}>Price (₹)</label>
                        <input
                            className={styles.input}
                            type="number"
                            value={formData.price}
                            onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                            required
                        />
                    </div>


                </div>

                <div className={styles.group}>
                    <label className={styles.label}>Details / Toggles</label>
                    {formData.details.map((detail, index) => (
                        <div key={index} className={styles.detailRow}>
                            <input
                                className={styles.input}
                                value={detail.title}
                                onChange={e => {
                                    const newDetails = [...formData.details];
                                    newDetails[index].title = e.target.value;
                                    setFormData({ ...formData, details: newDetails });
                                }}
                                placeholder="Title (e.g. Benefits)"
                            />
                            <input
                                className={styles.input}
                                value={detail.description}
                                onChange={e => {
                                    const newDetails = [...formData.details];
                                    newDetails[index].description = e.target.value;
                                    setFormData({ ...formData, details: newDetails });
                                }}
                                placeholder="Description"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    const newDetails = formData.details.filter((_, i) => i !== index);
                                    setFormData({ ...formData, details: newDetails });
                                }}
                                style={{ color: 'red', padding: '0.5rem' }}
                            >
                                X
                            </Button>
                        </div>
                    ))}
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setFormData({ ...formData, details: [...formData.details, { title: '', description: '' }] })}
                        style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}
                    >
                        + Add Detail Section
                    </Button>
                </div>

                <div className={styles.group}>
                    <label className={styles.label}>Image</label>
                    <div className={styles.imageUpload}>
                        {formData.imageId && formData.imageId.startsWith('/') && (
                            <div className={styles.preview}>
                                <img
                                    src={formData.imageId}
                                    alt="Preview"
                                    style={{ height: '100px', borderRadius: '0.5rem' }}
                                />
                            </div>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    const data = new FormData();
                                    data.append('file', file);
                                    // Lazy import to avoid server action issues if any
                                    const { uploadImageAction } = await import('@/actions/upload');
                                    try {
                                        const url = await uploadImageAction(data);
                                        setFormData(prev => ({ ...prev, imageId: url }));
                                    } catch (err) {
                                        alert('Upload failed');
                                    }
                                }
                            }}
                        />
                        <input
                            className={styles.input}
                            value={formData.imageId}
                            onChange={e => setFormData({ ...formData, imageId: e.target.value })}
                            placeholder="Or enter image URL manualy"
                            style={{ marginTop: '0.5rem' }}
                        />
                    </div>

                    <div className={styles.group}>
                        <label className={styles.label}>Rating (1-5)</label>
                        <input
                            className={styles.input}
                            type="number"
                            min="1"
                            max="5"
                            step="0.1"
                            value={formData.rating}
                            onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })}
                            required
                        />
                    </div>
                </div>

                <div className={styles.actions}>
                    <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Puja'}</Button>
                </div>
            </form>
        </div>
    );
}
