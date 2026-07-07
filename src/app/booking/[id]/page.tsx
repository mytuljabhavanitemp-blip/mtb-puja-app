'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, use } from 'react';
import { getPujaByIdAction } from '@/actions/pujas';
import { getAvailableSlotsAction } from '@/actions/bookings';
import { getSiteSettingsAction } from '@/actions/settings';
import { Calendar } from '@/components/booking/Calendar';
import { TimeSlots } from '@/components/booking/TimeSlots';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { Puja, SiteConfig } from '@/lib/db';
import { MaintenanceScreen } from '@/components/MaintenanceScreen';
import { PujaDetailsModal } from '@/components/home/PujaDetailsModal';
import { Skeleton } from 'boneyard-js/react';
import { getPujaReviewsAction } from '@/actions/reviews';
import styles from './page.module.css';

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { user, openLogin } = useAuth();
    const { id: pujaId } = use(params);

    const [puja, setPuja] = useState<Puja | null>(null);
    const [siteSettings, setSiteSettings] = useState<SiteConfig | null>(null);
    const [reviews, setReviews] = useState<any[]>([]);

    // Fetch config and puja
    useEffect(() => {
        getSiteSettingsAction().then(settings => setSiteSettings(settings));
    }, []);

    useEffect(() => {
        if (pujaId) {
            getPujaByIdAction(pujaId).then(data => {
                if (data) setPuja(data);
            });
            getPujaReviewsAction(pujaId).then(data => {
                setReviews(data);
            });
        }
    }, [pujaId]);

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [selectedSlot, setSelectedSlot] = useState<string | undefined>(undefined);
    const [bookingMode, setBookingMode] = useState<'Physical' | 'Remote'>('Physical');
    const [unavailableSlots, setUnavailableSlots] = useState<string[]>([]);


    // Fetch unavailable slots when date changes
    useEffect(() => {
        if (selectedDate) {
            getAvailableSlotsAction(selectedDate.toISOString()).then(slots => {
                setUnavailableSlots(slots);
            });
            setSelectedSlot(undefined);
        }
    }, [selectedDate]);

    const [isExpanded, setIsExpanded] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

    if (siteSettings?.isMaintenanceMode) {
        return <MaintenanceScreen />;
    }

    if (!siteSettings || !puja) {
        return (
            <Skeleton name="booking-page" loading={true}>
                <div style={{ minHeight: '80vh' }} />
            </Skeleton>
        );
    }

    const words = puja.description.split(' ');
    const isLongDescription = words.length > 50;
    const displayDescription = (isLongDescription && !isExpanded)
        ? words.slice(0, 50).join(' ') + '...'
        : puja.description;

    const handleProceed = () => {
        if (!selectedDate || (bookingMode === 'Physical' && !selectedSlot)) return;

        // Store booking details in session storage (cleaner URL)
        sessionStorage.setItem('checkout_session', JSON.stringify({
            pujaId: puja.id,
            date: selectedDate.toISOString(),
            slot: bookingMode === 'Remote' ? 'E-Puja (Flexible)' : selectedSlot,
            bookingMode
        }));

        router.push('/checkout');
    };

    const InstructionsBox = (
        <div style={{ padding: '1.25rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#92400e', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                Devotees Instructions
            </h3>
            <ol style={{ margin: 0, paddingLeft: '1.25rem', color: '#92400e', fontSize: '0.9rem', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>Abhishek Puja is performed on the original idol of Tulja Bhavani Devi. Due to this, devotees cannot stay in the Garbharuha for long.</li>
                <li>The idol (Murti) of Tulja Bhavani Devi cannot be touched. One can Namaskar head on the silver Sinhasan.</li>
                <li>After the Abhishek Puja is performed inside the temple, other rituals are performed outside like Oti &amp; Arti etc.</li>
                <li>Devotees have to wait in a queue for any Abhishek Puja, it may take at least an hour to get from the Abhishek Pooja queue to the Garbharuha.</li>
            </ol>
        </div>
    );

    return (
        <Skeleton name="booking-page" loading={false}>
            <div className={styles.container}>
                <div className={styles.content}>
                <div className={styles.mainColumn}>
                    <div className={styles.imageContainer}>
                        {puja.imageId && puja.imageId.startsWith('/') ? (
                            <img src={puja.imageId} alt={puja.name} className={styles.pujaImage} />
                        ) : (
                            <div className={styles.imagePlaceholder}></div>
                        )}
                    </div>
                    <h1 className={styles.title}>{puja.name}</h1>

                    <div className={styles.descriptionWrapper}>
                        <p className={styles.desc}>{displayDescription}</p>
                        {isLongDescription && (
                            <button
                                className={styles.readMoreBtn}
                                onClick={() => setIsExpanded(!isExpanded)}
                            >
                                {isExpanded ? 'Show Less' : 'Read More'}
                            </button>
                        )}
                    </div>

                    <div className={styles.meta}>
                        <div className={styles.priceTag}>
                            ₹{puja.price}
                        </div>
                        {reviews.length > 0 && (
                            <div className={styles.ratingBadge}>
                                <span className={styles.starIcon}>★</span>
                                <span className={styles.ratingValue}>{(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)}</span>
                                <span className={styles.reviewCount}>({reviews.length} reviews)</span>
                            </div>
                        )}
                    </div>

                    {puja.details && puja.details.length > 0 && (
                        <div style={{ margin: '1.5rem 0' }}>
                            <Button 
                                variant="outline" 
                                onClick={() => setIsDetailsModalOpen(true)}
                                style={{ width: '100%', justifyContent: 'center', borderColor: 'var(--color-saffron)', color: 'var(--color-saffron)' }}
                            >
                                See Puja Details & Inclusions
                            </Button>
                        </div>
                    )}

                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>1. Booking Preference</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label style={{
                                display: 'flex', alignItems: 'center', gap: '1rem',
                                padding: '1rem', borderRadius: '12px', border: bookingMode === 'Physical' ? '2px solid var(--color-saffron)' : '1px solid #e5e7eb',
                                background: bookingMode === 'Physical' ? '#fff7ed' : '#ffffff',
                                cursor: 'pointer', transition: 'all 0.2s'
                            }}>
                                <input
                                    type="radio"
                                    name="bookingMode"
                                    value="Physical"
                                    checked={bookingMode === 'Physical'}
                                    onChange={(e) => setBookingMode(e.target.value as any)}
                                    style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-saffron)' }}
                                />
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '1.05rem', color: '#111827' }}>Attend Physically</div>
                                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>Come to Tuljapur and perform the puja in person.</div>
                                </div>
                            </label>

                            <label style={{
                                display: 'flex', alignItems: 'center', gap: '1rem',
                                padding: '1rem', borderRadius: '12px', border: bookingMode === 'Remote' ? '2px solid var(--color-blue)' : '1px solid #e5e7eb',
                                background: bookingMode === 'Remote' ? '#eff6ff' : '#ffffff',
                                cursor: 'pointer', transition: 'all 0.2s'
                            }}>
                                <input
                                    type="radio"
                                    name="bookingMode"
                                    value="Remote"
                                    checked={bookingMode === 'Remote'}
                                    onChange={(e) => setBookingMode(e.target.value as any)}
                                    style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-blue)' }}
                                />
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '1.05rem', color: '#111827' }}>Perform on my Behalf (Remote)</div>
                                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>We will perform the puja, share a video, and home deliver the Prasad.</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    {siteSettings.isBookingsClosed ? (
                        <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#fee2e2', borderRadius: '12px', color: '#991b1b', textAlign: 'center', border: '1px solid #fecaca' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Bookings Temporarily Closed</h3>
                            <p style={{ margin: 0, marginBottom: '1rem' }}>We are not accepting new bookings at this time. Please check back later!</p>
                            <div style={{ padding: '0.75rem', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fca5a5', display: 'inline-block' }}>
                                <span style={{ fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>For urgent queries, Contact Pujari:</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>📞 +91-8329161615</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className={styles.section}>
                                <h2 className={styles.sectionTitle}>2. Select Date</h2>
                                {user ? (
                                    <Calendar onSelectDate={setSelectedDate} selectedDate={selectedDate} />
                                ) : (
                                    <div className={styles.loginPrompt}>
                                        <div className={styles.placeholderCalendar}>
                                            <p>Login to see available dates and book this puja.</p>
                                            <Button onClick={openLogin}>Login Now</Button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {user && selectedDate && bookingMode === 'Physical' && (
                                <div className={styles.section}>
                                    <h2 className={styles.sectionTitle}>3. Select Time</h2>
                                    <TimeSlots
                                        onSelectSlot={setSelectedSlot}
                                        selectedSlot={selectedSlot}
                                        unavailableSlots={unavailableSlots}
                                    />
                                </div>
                            )}

                            {user && (
                                <div className={styles.actions}>
                                    <Button
                                        disabled={!selectedDate || (bookingMode === 'Physical' && !selectedSlot)}
                                        onClick={handleProceed}
                                        style={{ width: '100%', justifyContent: 'center', fontSize: '1.1rem' }}
                                    >
                                        Proceed to Checkout
                                    </Button>
                                </div>
                            )}

                            {!user && (
                                <div style={{ marginTop: '2rem' }}>
                                    <Button
                                        variant="outline"
                                        onClick={openLogin}
                                        style={{ width: '100%', justifyContent: 'center', borderColor: 'var(--color-saffron)', color: 'var(--color-saffron)' }}
                                    >
                                        Login to Book
                                    </Button>
                                </div>
                            )}

                            {/* Mobile Instructions */}
                            <div className={styles.mobileInstructions}>
                                {InstructionsBox}
                            </div>
                        </>
                    )}

                    {/* Reviews Section */}
                    {reviews.length > 0 && (
                        <div className={styles.section} style={{ marginTop: '3rem', borderTop: '1px solid var(--color-border)', paddingTop: '2rem' }}>
                            <h2 className={styles.sectionTitle}>Reviews for {puja.name}</h2>
                            <div className={styles.reviewsList}>
                                {reviews.map(review => (
                                    <div key={review.id} className={styles.reviewCard}>
                                        <div className={styles.reviewHeader}>
                                            <div>
                                                <span className={styles.reviewerName}>{review.userName}</span>
                                                <span className={styles.reviewDate}>
                                                    {new Date(review.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                            <div className={styles.stars}>
                                                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                            </div>
                                        </div>
                                        <p className={styles.comment}>{review.comment}</p>
                                        {review.imageUrl && (
                                            <div className={styles.reviewImageContainer}>
                                                <img src={review.imageUrl} alt="Review" className={styles.reviewImage} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column / Desktop Sidebar */}
                <div className={styles.sideColumn}>
                    <div className={styles.desktopInstructions}>
                        {InstructionsBox}
                    </div>
                </div>
            </div>

            <PujaDetailsModal 
                puja={puja} 
                isOpen={isDetailsModalOpen} 
                onClose={() => setIsDetailsModalOpen(false)} 
                hideBookButton
            />
        </div>
        </Skeleton>
    );
}
