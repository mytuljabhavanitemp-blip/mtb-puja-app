'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getUserBookingsAction } from '@/actions/bookings';
import { getSiteSettingsAction } from '@/actions/settings';
import { getAllGroupPujasAction } from '@/actions/groupPujas';
import { Booking, Review, SiteConfig, GroupPujaEvent } from '@/lib/db';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { submitReviewAction } from '@/actions/reviews';
import { DownloadReceiptButton } from '@/components/booking/DownloadReceiptButton';
import { MaintenanceScreen } from '@/components/MaintenanceScreen';
import { getReportingTime } from '@/utils/slots';
import { ReviewModal } from '@/components/ReviewModal';
import { Skeleton } from 'boneyard-js/react';
import styles from './page.module.css';

export default function DashboardPage() {
    const { user, isLoginOpen, openLogin, loading: authLoading } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [groupEvents, setGroupEvents] = useState<Record<string, GroupPujaEvent>>({});
    const [bookingsLoaded, setBookingsLoaded] = useState(false);
    const [reviewingBookingId, setReviewingBookingId] = useState<string | null>(null);
    const [viewingDetails, setViewingDetails] = useState<Booking | null>(null);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [siteSettings, setSiteSettings] = useState<SiteConfig | null>(null);
    const router = useRouter();

    useEffect(() => {
        getSiteSettingsAction().then(settings => setSiteSettings(settings));
    }, []);

    useEffect(() => {
        if (!user) return;

        Promise.all([
            getUserBookingsAction(user.phoneNumber),
            getAllGroupPujasAction()
        ]).then(([bookingsData, groupEventsData]: [Booking[], GroupPujaEvent[]]) => {
            setBookings(bookingsData);
            
            const eventsMap: Record<string, GroupPujaEvent> = {};
            groupEventsData.forEach((ev: GroupPujaEvent) => { eventsMap[ev.id] = ev; });
            setGroupEvents(eventsMap);
            
            setBookingsLoaded(true);
        });
    }, [user]);

    const handleReviewSubmit = async (rating: number, comment: string, imageBase64: string | null) => {
        if (!user || !reviewingBookingId) return;
        const booking = bookings.find(b => b.id === reviewingBookingId);
        if (!booking) return;

        try {
            await submitReviewAction({
                pujaId: booking.pujaId,
                userId: user.phoneNumber,
                userName: user.name || 'Devotee',
                rating,
                comment,
                imageUrl: imageBase64 || undefined
            });
            alert('Thank you for sharing your experience!');
            setReviewingBookingId(null);
        } catch (err: any) {
            throw err;
        }
    };

    if (authLoading || (user && !bookingsLoaded) || !siteSettings) {
        return (
            <Skeleton name="dashboard" loading={true}>
                <div style={{ minHeight: '80vh' }} />
            </Skeleton>
        );
    }

    if (!user) {
        return (
            <div className={styles.container} style={{ textAlign: 'center', marginTop: '4rem' }}>
                <h1>Please Login</h1>
                <p className={styles.emptyText}>You need to be logged in to view your bookings.</p>
                <Button onClick={openLogin} style={{ marginTop: '1rem' }}>Login Now</Button>
            </div>
        );
    }

    if (siteSettings.isMaintenanceMode) {
        return <MaintenanceScreen />;
    }

    return (
        <Skeleton name="dashboard" loading={false}>
        <div className={styles.container}>
            <h1 className={styles.title}>My Bookings</h1>

            {bookings.some(b => b.status === 'pending') && (
                <div className={styles.pendingNotice}>
                    📅 Your booking status is pending. We are checking the availability; it will change status after 45 minutes.
                </div>
            )}

            {bookings.length === 0 ? (
                <div className={styles.empty}>
                    <p className={styles.emptyText}>You haven't booked any pujas yet.</p>
                    <Button onClick={() => router.push('/')} variant="outline">Browse Pujas</Button>
                </div>
            ) : (
                <div className={styles.grid}>
                    {bookings.map(booking => {
                        const isGroup = booking.isGroupPuja;
                        const event = isGroup && booking.groupPujaId ? groupEvents[booking.groupPujaId] : null;

                        return (
                            <Card key={booking.id} className={styles.bookingCard}>
                                <div className={styles.bookingHeader}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        <h3 className={styles.pujaName}>{booking.pujaName}</h3>
                                        {booking.bookingMode === 'Remote' && (
                                            <span style={{ background: '#3b82f6', color: '#fff', fontSize: '0.65rem', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>E-PUJA</span>
                                        )}
                                        {isGroup && (
                                            <span style={{ background: '#f97316', color: '#fff', fontSize: '0.65rem', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>SCHEDULED</span>
                                        )}
                                    </div>
                                    <div className={styles.cardActions}>
                                        <div className={styles.tags} style={{ marginBottom: '1rem' }}>
                                            {booking.isPaid && (
                                                <span className={styles.paidTag}>PAID</span>
                                            )}
                                            <span className={`${styles.status} ${styles[booking.status]}`}>
                                                {event?.status === 'Completed' ? 'Completed' : booking.status}
                                            </span>
                                        </div>
                                        <DownloadReceiptButton bookingId={booking.id} status={event?.status === 'Completed' ? 'confirmed' : booking.status} />
                                    </div>
                                </div>
                                <div className={styles.details}>
                                    <div className={styles.detailRow}>
                                        <span className={styles.label}>Date:</span>
                                        <span>{new Date(booking.date).toLocaleDateString('en-IN')}</span>
                                    </div>
                                    {!isGroup && (
                                        <div className={styles.detailRow}>
                                            <span className={styles.label}>Time:</span>
                                            <div className={styles.slotDetails}>
                                                <span>{booking.slot}</span>
                                                <span className={styles.reportingTime}>Reporting: {getReportingTime(booking.slot)}</span>
                                            </div>
                                        </div>
                                    )}
                                    <div className={styles.detailRow}>
                                        <span className={styles.label}>Package Price:</span>
                                        <span>₹{booking.packagePrice || booking.price}</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.label}>Booking ID:</span>
                                        <span style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{booking.id}</span>
                                    </div>

                                    {booking.status === 'refunded' && (
                                        <div style={{
                                            marginTop: '1rem',
                                            padding: '0.85rem 1rem',
                                            background: '#fef2f2',
                                            border: '1px solid #fecaca',
                                            borderRadius: '12px',
                                            color: '#991b1b',
                                            fontSize: '0.85rem',
                                            textAlign: 'left'
                                        }}>
                                            <div style={{ fontWeight: 700, marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <span>⚠️</span> Refund Information
                                            </div>
                                            <p style={{ margin: 0, color: '#b91c1c', fontWeight: 500 }}>
                                                Your refund will be deposited within 7 working days.
                                            </p>
                                            {booking.refundReason && (
                                                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', color: '#7f1d1d', borderTop: '1px dashed #fca5a5', paddingTop: '0.5rem' }}>
                                                    <strong>Reason:</strong> {booking.refundReason}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {isGroup && event?.status === 'Completed' && event.videoUrl && (
                                        <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(249, 115, 22, 0.1)', borderRadius: '12px', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                                            <p style={{ fontSize: '0.85rem', color: '#f8fafc', marginBottom: '0.75rem', fontWeight: 500 }}>
                                                📹 Your puja recording is available
                                            </p>
                                            <a href={event.videoUrl} target="_blank" rel="noopener noreferrer">
                                                <Button size="sm" style={{ width: '100%' }}>Watch Video</Button>
                                            </a>
                                        </div>
                                    )}

                                    <div style={{ marginTop: '1rem' }}>
                                        <Button variant="outline" size="sm" onClick={() => setViewingDetails(booking)} style={{ marginRight: '0.5rem' }}>
                                            View Details
                                        </Button>
                                        {!isGroup && booking.status === 'confirmed' && reviewingBookingId !== booking.id && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setReviewingBookingId(booking.id)}
                                                style={{ borderColor: '#d4a017', color: '#d4a017' }}
                                            >
                                                Write Review
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Review Modal */}
            <ReviewModal
                isOpen={!!reviewingBookingId}
                onClose={() => setReviewingBookingId(null)}
                onSubmit={handleReviewSubmit}
                pujaName={bookings.find(b => b.id === reviewingBookingId)?.pujaName || ''}
            />

            {/* Devotee Details Modal */}
            {viewingDetails && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000, padding: '1rem', backdropFilter: 'blur(4px)'
                }}>
                    <div style={{
                        background: '#1e293b', borderRadius: '1rem', padding: '2rem',
                        width: '100%', maxWidth: '500px', maxHeight: '90vh',
                        overflowY: 'auto', border: '1px solid #334155',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ color: '#f1f5f9', margin: 0, fontSize: '1.2rem' }}>Booking Details</h2>
                            <button
                                onClick={() => setViewingDetails(null)}
                                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}
                            >×</button>
                        </div>
                        
                        <div style={{ marginBottom: '1.5rem' }}>
                            {viewingDetails.bookingMode === 'Remote' ? (
                                <>
                                    <h3 style={{ color: '#d4a017', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                        E-Puja Details & Delivery Details
                                    </h3>
                                    {!viewingDetails.remoteDetails ? (
                                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>No remote delivery details were provided.</p>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            <div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: '0.75rem', border: '1px solid #334155' }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
                                                    <div><span style={{ color: '#94a3b8', display: 'block', fontSize: '0.75rem', marginBottom: '0.2rem' }}>Devotee Name</span> <div style={{ color: '#f1f5f9', fontWeight: 600 }}>{viewingDetails.remoteDetails.name}</div></div>
                                                    <div><span style={{ color: '#94a3b8', display: 'block', fontSize: '0.75rem', marginBottom: '0.2rem' }}>Phone/Contact</span> <div style={{ color: '#f1f5f9' }}>{viewingDetails.remoteDetails.phone}</div></div>
                                                    <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#94a3b8', display: 'block', fontSize: '0.75rem', marginBottom: '0.2rem' }}>Shipping Address</span> <div style={{ color: '#f1f5f9', lineHeight: 1.4 }}>{viewingDetails.remoteDetails.address}</div></div>
                                                    <div><span style={{ color: '#94a3b8', display: 'block', fontSize: '0.75rem', marginBottom: '0.2rem' }}>City</span> <div style={{ color: '#f1f5f9' }}>{viewingDetails.remoteDetails.city}</div></div>
                                                    <div><span style={{ color: '#94a3b8', display: 'block', fontSize: '0.75rem', marginBottom: '0.2rem' }}>PIN Code</span> <div style={{ color: '#f1f5f9' }}>{viewingDetails.remoteDetails.pin}</div></div>
                                                    <div><span style={{ color: '#94a3b8', display: 'block', fontSize: '0.75rem', marginBottom: '0.2rem' }}>State</span> <div style={{ color: '#f1f5f9' }}>{viewingDetails.remoteDetails.state}</div></div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <h3 style={{ color: '#d4a017', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                        Devotee Information
                                    </h3>
                                    {!viewingDetails.devotees || viewingDetails.devotees.length === 0 ? (
                                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>No devotee details were provided for this booking.</p>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            {viewingDetails.devotees.map((d, i) => (
                                                <div key={i} style={{ background: '#0f172a', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #334155' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                        <span style={{ color: '#f1f5f9', fontWeight: 600 }}>{d.name}</span>
                                                        <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Age: {d.age}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                                        <span style={{ color: '#94a3b8' }}>{d.gender}</span>
                                                        <span style={{ color: '#d4a017', fontFamily: 'monospace' }}>{d.aadharNumber}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                        
                        <Button fullWidth onClick={() => setViewingDetails(null)}>Close</Button>
                    </div>
                </div>
            )}
        </div>
        </Skeleton>
    );
}
