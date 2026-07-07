'use client';

import { useEffect, useState } from 'react';
import { getAdminStatsAction, getAllBookingsAction } from '@/actions/admin';
import { getUpcomingGroupPujasAction, getGroupPujaBookingsAction } from '@/actions/groupPujas';
import { Booking, GroupPujaEvent } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function AdminDashboard() {
    const [stats, setStats] = useState({ totalUsers: 0, totalBookings: 0, totalRevenue: 0, groupParticipations: 0 });
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [upcomingGroupPujas, setUpcomingGroupPujas] = useState<GroupPujaEvent[]>([]);
    const [selectedPujaId, setSelectedPujaId] = useState<string | null>(null);
    const [participants, setParticipants] = useState<Booking[]>([]);
    const [loadingParticipants, setLoadingParticipants] = useState(false);

    useEffect(() => {
        getAdminStatsAction().then(data => {
            getAllBookingsAction().then(allBookings => {
                const groupBookings = allBookings.filter((b: any) => b.isGroupPuja);
                setStats({ ...data, groupParticipations: groupBookings.length });
                setBookings(allBookings.slice(0, 10)); // Just recent ones
            });
        });
        getUpcomingGroupPujasAction().then(setUpcomingGroupPujas);
    }, []);

    const handleViewParticipants = async (id: string) => {
        setSelectedPujaId(id);
        setLoadingParticipants(true);
        const data = await getGroupPujaBookingsAction(id);
        setParticipants(data);
        setLoadingParticipants(false);
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Admin Dashboard</h1>

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total Users</div>
                    <div className={styles.statValue}>{stats.totalUsers}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total Bookings</div>
                    <div className={styles.statValue}>{stats.totalBookings}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel} style={{ color: '#f97316' }}>Group Participations</div>
                    <div className={styles.statValue} style={{ color: '#f97316' }}>{stats.groupParticipations}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total Revenue</div>
                    <div className={styles.statValue}>₹{stats.totalRevenue}</div>
                </div>
            </div>

            {/* NEW SECTION: Scheduled Group Puja Participations */}
            <div className={styles.section} style={{ marginBottom: '3rem' }}>
                <h2 className={styles.sectionTitle}>Scheduled Group Puja Participations</h2>
                {upcomingGroupPujas.length === 0 ? (
                    <p style={{ color: '#94a3b8', fontStyle: 'italic', padding: '1rem' }}>No upcoming group pujas scheduled.</p>
                ) : (
                    <div className={styles.groupPujaGrid}>
                        {upcomingGroupPujas.map(puja => (
                            <div key={puja.id} className={styles.pujaCard}>
                                <h3 className={styles.pujaTitle}>{puja.title}</h3>
                                <div className={styles.pujaDate}>
                                    📅 {new Date(puja.scheduledTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f59e0b' }}>
                                        {puja.status === 'Upcoming' ? '⏳ Scheduled' : '✅ Completed'}
                                    </span>
                                    <Button size="sm" variant="outline" onClick={() => handleViewParticipants(puja.id)}>
                                        View Participants
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Recent Bookings (All)</h2>
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Puja</th>
                                <th>User</th>
                                <th>Date</th>
                                <th>Mode</th>
                                <th>Status</th>
                                <th>Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{booking.pujaName}</div>
                                        {booking.isGroupPuja && <span style={{ fontSize: '0.6rem', background: '#fff7ed', color: '#c2410c', padding: '0.1rem 0.3rem', borderRadius: '4px', textTransform: 'uppercase' }}>Group</span>}
                                    </td>
                                    <td>
                                        <div style={{ fontSize: '0.85rem' }}>{booking.remoteDetails?.name || booking.userId}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{booking.userId}</div>
                                    </td>
                                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                                    <td>{booking.bookingMode}</td>
                                    <td>
                                        <span className={`${styles.status} ${styles[booking.status]}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td>₹{booking.price}</td>
                                </tr>
                            ))}
                            {bookings.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No bookings yet</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Participants Modal */}
            {selectedPujaId && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <div>
                                <h2 style={{ color: 'var(--color-maroon)', margin: 0 }}>Participant List</h2>
                                <p style={{ color: '#64748b', margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>
                                    {upcomingGroupPujas.find(p => p.id === selectedPujaId)?.title}
                                </p>
                            </div>
                            <button 
                                onClick={() => setSelectedPujaId(null)}
                                style={{ background: '#f1f5f9', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '1.2rem', color: '#64748b' }}
                            >×</button>
                        </div>

                        <div className={styles.modalBody}>
                            {loadingParticipants ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading participants...</div>
                            ) : participants.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>No one has joined this puja yet.</div>
                            ) : (
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Phone</th>
                                                <th>City/State</th>
                                                <th>Full Address</th>
                                                <th>Package</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {participants.map(p => (
                                                <tr key={p.id}>
                                                    <td><div style={{ fontWeight: 600 }}>{p.remoteDetails?.name}</div></td>
                                                    <td>{p.remoteDetails?.phone}</td>
                                                    <td>
                                                        <div>{p.remoteDetails?.city}</div>
                                                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{p.remoteDetails?.state} - {p.remoteDetails?.pin}</div>
                                                    </td>
                                                    <td style={{ maxWidth: '250px', fontSize: '0.8rem' }}>{p.remoteDetails?.address}</td>
                                                    <td>₹{p.price}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                        
                        <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', background: '#fafafa' }}>
                            <Button onClick={() => setSelectedPujaId(null)}>Close List</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
