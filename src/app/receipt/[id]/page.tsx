'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getBookingByIdAction } from '@/actions/bookings';
import { Booking } from '@/lib/db';
import { getReportingTime } from '@/utils/slots';
import { TrustWidget } from '@/components/ui/TrustWidget';
import styles from './page.module.css';

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [booking, setBooking] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            getBookingByIdAction(id).then(data => {
                if (data) setBooking(data);
                setLoading(false);
            });
        }
    }, [id]);

    if (loading) return <div className={styles.loading}>Loading Receipt...</div>;
    if (!booking) return <div className={styles.error}>Receipt not found</div>;

    return (
        <div className={styles.container}>
            <div className={styles.receipt}>
                <div className={styles.header}>
                    <img src="/logo.jpg" alt="Logo" className={styles.logoIcon} />
                    <h1>Booking Receipt</h1>
                    <p>Order ID: {booking.id}</p>
                </div>

                <div className={styles.content}>
                    <div className={styles.row} style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', borderLeft: '3px solid #f5a524', marginBottom: '0.5rem' }}>
                        <div>
                            <span style={{ fontWeight: 600, color: '#334155' }}>Pujari:</span>
                            <div style={{ fontSize: '0.7rem', color: '#ef4444', marginTop: '2px' }}>Cannot be changed</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontWeight: 700, color: '#0f172a', display: 'block' }}>Dhanraj Karde-Patil</span>
                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>+91-8329161615</span>
                        </div>
                    </div>
                    <div className={styles.row}>
                        <span>Puja / Seva:</span>
                        <span>{booking.pujaName}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Puja / Seva Date:</span>
                        <span>{new Date(booking.date).toLocaleDateString('en-IN')}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Slot:</span>
                        <div style={{ textAlign: 'right' }}>
                            <div>{booking.slot}</div>
                            {booking.slot !== 'Scheduled Time' && (
                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Reporting Time: {getReportingTime(booking.slot)}</div>
                            )}
                        </div>
                    </div>
                    <div className={styles.row}>
                        <span>Customer ID:</span>
                        <span>{booking.userId}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Total Amount:</span>
                        <span>₹{booking.price}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Status:</span>
                        <span className={styles[booking.status]}>{booking.status.toUpperCase()}</span>
                    </div>
                </div>

                <div className={styles.instructions}>
                    <h3>Devotees Instructions</h3>
                    <ol>
                        <li>Abhishek Puja is performed on the original idol of Tulja Bhavani Devi. Due to this, devotees cannot stay in the Garbharuha for long.</li>
                        <li>The idol (Murti) of Tulja Bhavani Devi cannot be touched. One can Namaskar head on the silver Sinhasan.</li>
                        <li>After the Abhishek Puja is performed inside the temple, other rituals are performed outside like Oti & Arti etc.</li>
                        <li>Devotees have to wait in a queue for any Abhishek Puja, it may take at least an hour to get from the Abhishek Pooja queue to the Garbharuha.</li>
                    </ol>
                </div>

                <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
                    <TrustWidget />
                </div>

                <div className={styles.footer}>
                    <button onClick={() => window.print()} className={styles.printBtn}>
                        Download / Print
                    </button>
                    <button onClick={() => router.back()} className={styles.backBtn}>
                        Back
                    </button>
                </div>
            </div>
        </div>
    );
}
