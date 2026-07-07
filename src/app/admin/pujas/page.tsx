'use client';

import { Skeleton } from 'boneyard-js/react';
import { useEffect, useState } from 'react';
import { getAllPujasAction, deletePujaAction, reorderPujasAction } from '@/actions/pujas';
import { Puja } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import styles from './page.module.css';

export default function AdminPujasPage() {
    const [pujas, setPujas] = useState<Puja[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasChanged, setHasChanged] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadPujas();
    }, []);

    const loadPujas = () => {
        getAllPujasAction().then(data => {
            setPujas(data);
            setHasChanged(false);
            setLoading(false);
        });
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this Puja?')) {
            await deletePujaAction(id);
            loadPujas();
        }
    };

    const moveUp = (index: number) => {
        if (index === 0) return;
        const newPujas = [...pujas];
        [newPujas[index - 1], newPujas[index]] = [newPujas[index], newPujas[index - 1]];
        setPujas(newPujas);
        setHasChanged(true);
    };

    const moveDown = (index: number) => {
        if (index === pujas.length - 1) return;
        const newPujas = [...pujas];
        [newPujas[index + 1], newPujas[index]] = [newPujas[index], newPujas[index + 1]];
        setPujas(newPujas);
        setHasChanged(true);
    };

    const handleSaveOrder = async () => {
        setIsSaving(true);
        try {
            await reorderPujasAction(pujas);
            setHasChanged(false);
            alert('New order saved successfully!');
        } catch (err) {
            alert('Failed to save order');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <Skeleton name="admin-pujas" loading={true}>
                <div style={{ padding: '2rem', height: '100vh', background: '#0f172a' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                        <div style={{ height: '40px', width: '200px', background: '#1e293b' }} />
                        <div style={{ height: '40px', width: '150px', background: '#1e293b' }} />
                    </div>
                    <div style={{ height: '400px', background: '#1e293b' }} />
                </div>
            </Skeleton>
        );
    }

    return (
        <Skeleton name="admin-pujas" loading={false}>
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Manage Pujas</h1>
                <div className={styles.headerActions}>
                    {hasChanged && (
                        <Button 
                            variant="outline" 
                            onClick={handleSaveOrder} 
                            disabled={isSaving}
                            style={{ borderColor: 'var(--color-maroon)', color: 'var(--color-maroon)' }}
                        >
                            {isSaving ? 'Saving...' : 'Save Arrangement'}
                        </Button>
                    )}
                    <Link href="/admin/pujas/new">
                        <Button>+ Add New Puja</Button>
                    </Link>
                </div>
            </div>

            <div className={styles.grid}>
                {pujas.map((puja, index) => (
                    <div key={puja.id} className={styles.card}>
                        <div className={styles.cardHeader}>
                            <div className={styles.reorderControls}>
                                <button 
                                    className={styles.reorderBtn} 
                                    onClick={() => moveUp(index)}
                                    disabled={index === 0}
                                    title="Move Up"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                                </button>
                                <button 
                                    className={styles.reorderBtn} 
                                    onClick={() => moveDown(index)}
                                    disabled={index === pujas.length - 1}
                                    title="Move Down"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                </button>
                            </div>
                            <div className={styles.cardContent}>
                                <h3 className={styles.pujaName}>
                                    <span className={styles.orderBadge}>{index + 1}</span>
                                    {puja.name}
                                </h3>
                                <p className={styles.pujaPrice}>₹{puja.price}</p>
                                <p className={styles.pujaDuration}>{puja.duration}</p>
                            </div>
                        </div>
                        <div className={styles.actions}>
                            <Link href={`/admin/pujas/${puja.id}`}>
                                <Button variant="outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>Edit</Button>
                            </Link>
                            <Button
                                variant="ghost"
                                onClick={() => handleDelete(puja.id)}
                                style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', color: 'var(--color-error)' }}
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        </Skeleton>
    );
}
