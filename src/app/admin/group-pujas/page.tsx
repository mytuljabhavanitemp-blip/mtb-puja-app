'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { getAllGroupPujasAction, deleteGroupPujaAction, getGroupPujaBookingsAction } from '@/actions/groupPujas';
import { GroupPujaEvent, Booking } from '@/lib/db';
import styles from './page.module.css';
import { Skeleton } from 'boneyard-js/react';

export default function AdminGroupPujasPage() {
    const [events, setEvents] = useState<GroupPujaEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loadingBookings, setLoadingBookings] = useState(false);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        setLoading(true);
        const data = await getAllGroupPujasAction();
        setEvents(data);
        setLoading(false);
    };

    const handleViewBookings = async (id: string) => {
        setSelectedEventId(id);
        setLoadingBookings(true);
        const data = await getGroupPujaBookingsAction(id);
        setBookings(data);
        setLoadingBookings(false);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this group puja event?')) {
            const success = await deleteGroupPujaAction(id);
            if (success) {
                loadEvents();
            } else {
                alert('Failed to delete event');
            }
        }
    };

    if (loading) {
        return (
            <Skeleton name="admin-group-pujas" loading={true}>
                <div className={styles.container}>
                    <div className={styles.header}>
                        <div style={{ height: '40px', width: '300px', background: '#f1f5f9', borderRadius: '8px' }} />
                        <div style={{ height: '40px', width: '150px', background: '#f1f5f9', borderRadius: '8px' }} />
                    </div>
                    <div className={styles.grid}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{ height: '400px', background: '#ffffff', borderRadius: '24px', border: '1px solid #f1f5f9' }} />
                        ))}
                    </div>
                </div>
            </Skeleton>
        );
    }

    const selectedEvent = events.find(e => e.id === selectedEventId);

    return (
        <Skeleton name="admin-group-pujas" loading={false}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Scheduled Group Pujas</h1>
                    <Link href="/admin/group-pujas/new">
                        <Button size="lg">+ Schedule New Puja</Button>
                    </Link>
                </div>

                <div className={styles.grid}>
                    {events.map(event => (
                        <div key={event.id} className={styles.card}>
                            <img src={event.imageUrl} alt={event.title} className={styles.cardImage} />
                            <div className={styles.cardContent}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <span className={`${styles.status} ${event.status === 'Upcoming' ? styles.upcoming : styles.completed}`}>
                                        {event.status}
                                    </span>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => handleViewBookings(event.id)}
                                        style={{ borderColor: 'var(--color-maroon)', color: 'var(--color-maroon)' }}
                                    >
                                        View Bookings
                                    </Button>
                                </div>
                                <h3 className={styles.eventName}>{event.title}</h3>
                                <div className={styles.eventTime}>
                                    📅 {new Date(event.scheduledTime).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })} at {new Date(event.scheduledTime).toLocaleTimeString('en-IN', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </div>
                                <div className={styles.packageList}>
                                    {event.packages.map((pkg, idx) => (
                                        <div key={idx} className={styles.packageName}>
                                            <span>{pkg.name}</span>
                                            <span>₹{pkg.price}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className={styles.actions}>
                                <Link href={`/admin/group-pujas/${event.id}`} style={{ flex: 1 }}>
                                    <Button variant="outline" style={{ width: '100%', borderColor: '#e2e8f0' }}>Edit Details</Button>
                                </Link>
                                <Button 
                                    variant="ghost" 
                                    style={{ color: '#ef4444' }} 
                                    onClick={() => handleDelete(event.id)}
                                >
                                    Delete
                                </Button>
                            </div>
                        </div>
                    ))}

                    {events.length === 0 && (
                        <div className={styles.emptyState}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🪔</div>
                            <h3 className={styles.eventName}>No group pujas scheduled</h3>
                            <p style={{ color: '#64748b', marginBottom: '1.5rem', maxWidth: '400px', marginInline: 'auto' }}>
                                Start by creating your first scheduled remote puja to engage your community.
                            </p>
                            <Link href="/admin/group-pujas/new">
                                <Button>Schedule My First Puja</Button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Bookings Modal */}
                {selectedEventId && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)',
                        backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', zIndex: 1000, padding: '2rem'
                    }}>
                        <div style={{
                            background: '#ffffff', borderRadius: '24px', width: '100%',
                            maxWidth: '900px', maxHeight: '90vh', overflow: 'hidden',
                            display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
                        }}>
                            <div style={{ padding: '2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h2 style={{ color: 'var(--color-maroon)', margin: 0 }}>Participants: {selectedEvent?.title}</h2>
                                    <p style={{ color: '#64748b', margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>Total Bookings: {bookings.length}</p>
                                </div>
                                <button 
                                    onClick={() => setSelectedEventId(null)}
                                    style={{ background: '#f1f5f9', border: 'none', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', fontSize: '1.5rem', color: '#64748b' }}
                                >×</button>
                            </div>

                            <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
                                {loadingBookings ? (
                                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                                        <div className="spinner" style={{ border: '4px solid #f3f3f3', borderTop: '4px solid var(--color-saffron)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
                                        <p style={{ marginTop: '1rem', color: '#64748b' }}>Loading participant details...</p>
                                    </div>
                                ) : bookings.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                        <p>No bookings found for this event yet.</p>
                                    </div>
                                ) : (
                                    <div style={{ overflowX: 'auto', width: '100%', minWidth: 0 }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                                                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>DEVOTEE INFO</th>
                                                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>CONTACT</th>
                                                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>SHIPPING ADDRESS</th>
                                                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>PACKAGE</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {bookings.map(b => (
                                                    <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '1rem 0.75rem' }}>
                                                            <div style={{ fontWeight: 700, color: '#1e293b', whiteSpace: 'nowrap' }}>{b.remoteDetails?.name || 'Unknown'}</div>
                                                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: {b.id.slice(-8)}</div>
                                                        </td>
                                                        <td style={{ padding: '1rem 0.75rem' }}>
                                                            <div style={{ color: '#475569', whiteSpace: 'nowrap' }}>{b.remoteDetails?.phone}</div>
                                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.remoteDetails?.email}</div>
                                                        </td>
                                                        <td style={{ padding: '1rem 0.75rem', maxWidth: '250px' }}>
                                                            <div style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.4, wordBreak: 'break-word' }}>{b.remoteDetails?.address}</div>
                                                            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-saffron)', marginTop: '0.25rem', whiteSpace: 'nowrap' }}>
                                                                {b.remoteDetails?.city}, {b.remoteDetails?.state} - {b.remoteDetails?.pin}
                                                            </div>
                                                        </td>
                                                        <td style={{ padding: '1rem 0.75rem' }}>
                                                            <span style={{ background: '#fff7ed', color: '#c2410c', padding: '0.25rem 0.75rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                                                ₹{b.price}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                            
                            <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', background: '#fafafa' }}>
                                <Button onClick={() => setSelectedEventId(null)}>Close Participant List</Button>
                            </div>
                        </div>
                        <style>{`
                            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                        `}</style>
                    </div>
                )}
            </div>
        </Skeleton>
    );
}

