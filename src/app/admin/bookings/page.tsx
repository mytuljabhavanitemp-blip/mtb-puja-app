'use client';

import { Skeleton } from 'boneyard-js/react';
import { useState, useEffect } from 'react';
import { updateBookingStatusAction } from '@/actions/bookings';
import { getAllBookingsAction } from '@/actions/admin';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function AdminBookingsPage() {
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterPuja, setFilterPuja] = useState('all');

    useEffect(() => {
        loadBookings();
    }, []);

    const loadBookings = () => {
        getAllBookingsAction().then(data => {
            setBookings(data);
            setLoading(false);
        });
    };

    const [refundBookingId, setRefundBookingId] = useState<string | null>(null);
    const [refundReasonInput, setRefundReasonInput] = useState('');

    const handleStatusChange = async (id: string, newStatus: any) => {
        if (newStatus === 'refunded') {
            setRefundBookingId(id);
            setRefundReasonInput('');
            return;
        }
        await updateBookingStatusAction(id, newStatus);
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    };

    const handleConfirmRefund = async () => {
        if (!refundBookingId) return;
        await updateBookingStatusAction(refundBookingId, 'refunded', refundReasonInput);
        setBookings(prev => prev.map(b => b.id === refundBookingId ? { ...b, status: 'refunded', refundReason: refundReasonInput } : b));
        setRefundBookingId(null);
        setRefundReasonInput('');
    };

    const handleCancelRefund = () => {
        setRefundBookingId(null);
        setRefundReasonInput('');
    };

    if (loading) {
        return (
            <Skeleton name="admin-bookings" loading={true}>
                <div style={{ width: '100%', minHeight: '100vh', background: '#ffffff' }}>
                    <div style={{ height: '40px', width: '250px', background: '#f1f5f9', marginBottom: '2rem', borderRadius: '8px' }} />
                    <div style={{ height: '400px', width: '100%', background: '#f1f5f9', borderRadius: '16px' }} />
                </div>
            </Skeleton>
        );
    }

    const uniquePujas = Array.from(new Set(bookings.map(b => b.pujaName)));

    const filteredBookings = bookings.filter(b => {
        if (filterStatus !== 'all' && b.status !== filterStatus) return false;
        if (filterPuja !== 'all' && b.pujaName !== filterPuja) return false;
        return true;
    });

    return (
        <Skeleton name="admin-bookings" loading={false}>
        <div className={styles.container}>
            <h1 className={styles.title}>Manage Bookings</h1>

            <div className={styles.filterBar}>
                <div className={styles.filterGroup}>
                    <label>Status:</label>
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={styles.filterSelect}>
                        <option value="all">All</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="refunded">Refunded</option>
                    </select>
                </div>
                <div className={styles.filterGroup}>
                    <label>Puja/Seva:</label>
                    <select value={filterPuja} onChange={e => setFilterPuja(e.target.value)} className={styles.filterSelect}>
                        <option value="all">All Pujas</option>
                        {uniquePujas.map(p => <option key={p as string} value={p as string}>{p as string}</option>)}
                    </select>
                </div>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>User Info</th>
                            <th>Puja / Seva</th>
                            <th>Scheduled Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBookings.map(booking => (
                            <tr key={booking.id}>
                                <td>
                                    <div style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{booking.remoteDetails?.name || 'User'}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{booking.userId}</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{booking.pujaName}</div>
                                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.2rem' }}>
                                        {booking.bookingMode === 'Remote' && <span style={{ background: '#eff6ff', color: '#2563eb', fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 700, textTransform: 'uppercase' }}>E-PUJA</span>}
                                        {booking.isGroupPuja && <span style={{ background: '#fff7ed', color: '#c2410c', fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 700, textTransform: 'uppercase' }}>GROUP</span>}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{new Date(booking.date).toLocaleDateString('en-IN')}</div>
                                    <div className={styles.slot}>{booking.slot}</div>
                                </td>
                                <td>
                                    <select
                                        value={booking.status}
                                        onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                                        className={`${styles.select} ${styles[booking.status]}`}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="confirmed">Confirmed</option>
                                        <option value="cancelled">Cancelled</option>
                                        <option value="refunded">Refunded</option>
                                    </select>
                                </td>
                                <td>
                                    <button className={styles.btn} onClick={() => setSelectedBooking(booking)}>View Details</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Booking Details Modal */}
            {selectedBooking && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, padding: '1rem'
                }}>
                    <div style={{
                        background: '#ffffff', borderRadius: '1.5rem', padding: '2.5rem',
                        width: '100%', maxWidth: '650px', maxHeight: '90vh',
                        overflowY: 'auto', border: '1px solid var(--color-border)',
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ color: 'var(--color-maroon)', margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Booking Information</h2>
                            <button
                                onClick={() => setSelectedBooking(null)}
                                style={{ background: '#f1f5f9', border: 'none', color: '#64748b', width: '36px', height: '36px', borderRadius: '50%', fontSize: '1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >×</button>
                        </div>

                        {/* Booking Info */}
                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ color: 'var(--color-saffron)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '1rem', fontWeight: 800 }}>Primary Details</h3>
                            {[
                                { label: 'Booking ID', value: selectedBooking.id },
                                { label: 'User Phone', value: selectedBooking.userId },
                                { label: 'Puja', value: selectedBooking.pujaName },
                                { label: 'Date', value: new Date(selectedBooking.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) },
                                { label: 'Time Slot', value: selectedBooking.slot },
                                { label: 'Mode', value: selectedBooking.bookingMode || 'Physical' },
                                { label: 'Amount', value: `₹${selectedBooking.price}`, emphasis: true },
                                { label: 'Status', value: selectedBooking.status?.toUpperCase(), badge: true },
                                { label: 'Booked On', value: new Date(selectedBooking.bookedAt).toLocaleString('en-IN') },
                                ...(selectedBooking.status === 'refunded' && selectedBooking.refundReason ? [
                                    { label: 'Refund Reason', value: selectedBooking.refundReason }
                                ] : []),
                            ].map(item => (
                                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
                                    <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>{item.label}</span>
                                    <span style={{ 
                                        color: item.emphasis ? 'var(--color-maroon)' : 'var(--color-text-primary)', 
                                        fontSize: '0.85rem', 
                                        fontWeight: 700, 
                                        textAlign: 'right' 
                                    }}>{item.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Details (Devotee or Remote) */}
                        <div>
                            {selectedBooking.bookingMode === 'Remote' ? (
                                <>
                                    <h3 style={{ color: 'var(--color-saffron)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '1rem', fontWeight: 800 }}>
                                        Remote Delivery Details
                                    </h3>
                                    {!selectedBooking.remoteDetails ? (
                                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>No remote delivery details provided.</p>
                                    ) : (
                                        <div style={{ background: '#fafafa', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #f1f5f9' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
                                                <div><span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Name:</span> <div style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>{selectedBooking.remoteDetails.name}</div></div>
                                                <div><span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Phone:</span> <div style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>{selectedBooking.remoteDetails.phone}</div></div>
                                                <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Shipping Address:</span> <div style={{ color: 'var(--color-text-primary)', fontWeight: 600, lineHeight: 1.4 }}>{selectedBooking.remoteDetails.address}</div></div>
                                                <div><span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Location:</span> <div style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>{selectedBooking.remoteDetails.city}, {selectedBooking.remoteDetails.state}</div></div>
                                                <div><span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>PIN:</span> <div style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>{selectedBooking.remoteDetails.pin}</div></div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <h3 style={{ color: 'var(--color-saffron)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '1rem', fontWeight: 800 }}>
                                        Devotee Details ({selectedBooking.devotees?.length || 0})
                                    </h3>
                                    {!selectedBooking.devotees || selectedBooking.devotees.length === 0 ? (
                                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>No devotee details provided.</p>
                                    ) : (
                                        <div style={{ background: '#fafafa', borderRadius: '1rem', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                                <thead>
                                                    <tr style={{ background: '#f1f5f9' }}>
                                                        <th style={{ padding: '0.75rem', color: '#64748b', textAlign: 'left', fontWeight: 700 }}>Name</th>
                                                        <th style={{ padding: '0.75rem', color: '#64748b', textAlign: 'left', fontWeight: 700 }}>Age/Sex</th>
                                                        <th style={{ padding: '0.75rem', color: '#64748b', textAlign: 'left', fontWeight: 700 }}>Aadhar</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedBooking.devotees.map((d: any, i: number) => (
                                                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                            <td style={{ padding: '0.75rem', color: 'var(--color-text-primary)', fontWeight: 600 }}>{d.name}</td>
                                                            <td style={{ padding: '0.75rem', color: 'var(--color-text-primary)' }}>{d.age} / {d.gender[0]}</td>
                                                            <td style={{ padding: '0.75rem', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>{d.aadharNumber}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <Button
                            onClick={() => setSelectedBooking(null)}
                            size="lg"
                            style={{ width: '100%', marginTop: '2.5rem' }}
                        >Close Details</Button>
                    </div>
                </div>
            )}

            {refundBookingId && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1001, padding: '1rem'
                }}>
                    <div style={{
                        background: '#ffffff', borderRadius: '1.5rem', padding: '2.5rem',
                        width: '100%', maxWidth: '450px',
                        border: '1px solid var(--color-border)',
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
                    }}>
                        <h2 style={{ color: 'var(--color-maroon)', margin: 0, fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
                            Reason for Refund
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.4' }}>
                            Please provide a reason for the refund. This reason will be visible to the user on their dashboard.
                        </p>
                        <textarea
                            value={refundReasonInput}
                            onChange={(e) => setRefundReasonInput(e.target.value)}
                            placeholder="e.g. Priest unavailable, double booking, temple holiday..."
                            style={{
                                width: '100%',
                                minHeight: '100px',
                                padding: '0.75rem',
                                borderRadius: '0.5rem',
                                border: '1px solid #cbd5e1',
                                fontSize: '0.875rem',
                                marginBottom: '1.5rem',
                                outline: 'none',
                                resize: 'vertical',
                                color: 'var(--color-text-primary)'
                            }}
                        />
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <Button
                                variant="outline"
                                onClick={handleCancelRefund}
                                size="sm"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleConfirmRefund}
                                size="sm"
                                style={{ background: 'var(--color-maroon)', color: '#fff' }}
                            >
                                Confirm Refund
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </Skeleton>
    );
}
