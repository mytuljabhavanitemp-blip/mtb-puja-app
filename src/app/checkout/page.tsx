'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { getPujaByIdAction } from '@/actions/pujas';
import { createBookingAction, checkSlotAvailabilityAction } from '@/actions/bookings';
import { createRazorpayOrderAction } from '@/actions/payment';
import { getPaymentSettingsAction, getSiteSettingsAction } from '@/actions/settings';
import { useAuth } from '@/context/AuthContext';
import { Puja, SiteConfig, PaymentConfig } from '@/lib/db';
import { formatDate } from '@/utils/date';
import { getReportingTime } from '@/utils/slots';
import { MaintenanceScreen } from '@/components/MaintenanceScreen';
import styles from './page.module.css';
import Script from 'next/script';

declare global {
    interface Window {
        Razorpay: any;
    }
}

function CheckoutContent() {
    // 1. All Hooks must be at the top level
    const router = useRouter();
    const { user, openLogin } = useAuth();

    // State Hooks
    const [pujaId, setPujaId] = useState<string | null>(null);
    const [date, setDate] = useState<string | null>(null);
    const [slot, setSlot] = useState<string | null>(null);
    const [bookingMode, setBookingMode] = useState<'Physical' | 'Remote'>('Physical');
    const [puja, setPuja] = useState<Puja | null>(null);
    const [loading, setLoading] = useState(true);
    const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
    const [siteSettings, setSiteSettings] = useState<SiteConfig | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showMockGateway, setShowMockGateway] = useState<{ visible: boolean, gateway: string }>({ visible: false, gateway: '' });
    
    // Dakshina States
    const [dakshina, setDakshina] = useState(101);
    const [dakshinaType, setDakshinaType] = useState<'preset' | 'custom' | 'none'>('preset');
    const [customDakshina, setCustomDakshina] = useState(0);

    // Effect: Load Initial Global Data
    useEffect(() => {
        getSiteSettingsAction().then(settings => setSiteSettings(settings));
    }, []);

    // Effect: Load Session Data
    useEffect(() => {
        const sessionData = sessionStorage.getItem('checkout_session');
        if (!sessionData) {
            router.push('/');
            return;
        }

        try {
            const { pujaId, date, slot, bookingMode } = JSON.parse(sessionData);
            setPujaId(pujaId);
            setDate(date);
            setSlot(slot);
            setBookingMode(bookingMode || 'Physical');
        } catch (e) {
            router.push('/');
        }
    }, [router]);

    // Effect: Fetch Puja Details
    useEffect(() => {
        if (pujaId) {
            getPujaByIdAction(pujaId).then(data => {
                if (data) setPuja(data);
                setLoading(false);
            });
        }
    }, [pujaId]);

    // Effect: Fetch Payment Settings
    useEffect(() => {
        getPaymentSettingsAction().then(config => {
            setPaymentConfig(config);
        });
    }, []);

    // 2. Conditional Rendering happens AFTER all hooks
    if (loading || !siteSettings) return <div className={styles.loading}>Loading Checkout...</div>;

    if (siteSettings.isMaintenanceMode) {
        return <MaintenanceScreen />;
    }

    if (!puja || !date || !slot) {
        return <div className={styles.error}>Invalid Checkout Session</div>;
    }

    const handlePayment = async () => {
        if (!user) {
            openLogin();
            return;
        }

        setIsProcessing(true);
        try {
            const isAvailable = await checkSlotAvailabilityAction(date, slot);
            if (!isAvailable) {
                alert("This slot is no longer available. Please select another time or date.");
                router.push(`/booking/${puja.id}`);
                return;
            }
        } catch (error) {
            console.error("Availability check failed:", error);
        } finally {
            setIsProcessing(false);
        }

        if (!paymentConfig?.isEnabled) {
            // Offline / no-payment flow - NOT paid
            sessionStorage.setItem('booking_pending', JSON.stringify({
                pujaId: puja.id,
                pujaName: puja.name,
                date: date,
                slot: slot,
                userId: user.phoneNumber,
                price: puja.price,
                bookingMode,
                isPaid: false
            }));
            router.push('/devotees');
            return;
        }

        const activeGateway = paymentConfig.activeGateway || 'razorpay';
        const totalAmount = puja.price + dakshina;
        
        if (activeGateway === 'razorpay') {
            const res = await createRazorpayOrderAction(totalAmount);
            const options = {
                key: paymentConfig.razorpay?.keyId || 'rzp_test_mock_12345',
                amount: res.amount,
                currency: res.currency,
                name: 'myTuljabhavani',
                description: `Payment for ${puja.name} + Dakshina`,
                image: '/logo.png',
                order_id: res.id,
                handler: async function (response: any) {
                    sessionStorage.setItem('booking_pending', JSON.stringify({
                        pujaId: puja.id,
                        pujaName: puja.name,
                        date: date,
                        slot: slot,
                        userId: user.phoneNumber,
                        price: puja.price,
                        dakshina: dakshina,
                        totalPrice: totalAmount,
                        bookingMode,
                        isPaid: true
                    }));
                    router.push('/devotees');
                },
                prefill: {
                    name: user.name || 'Devotee',
                    contact: user.phoneNumber
                },
                theme: { color: '#1e3a8a' }
            };
            const rzp1 = new window.Razorpay(options);
            rzp1.open();
        } else {
            // Instead of silent redirect, show a mock hosted checkout UI
            setIsProcessing(true);
            setTimeout(() => {
                setIsProcessing(false);
                setShowMockGateway({ visible: true, gateway: activeGateway });
            }, 800); // Simulate API call to fetch payment intent
        }
    };

    const handleMockPaymentSuccess = () => {
        const totalAmount = puja.price + dakshina;
        setShowMockGateway({ visible: false, gateway: '' });
        sessionStorage.setItem('booking_pending', JSON.stringify({
            pujaId: puja.id,
            pujaName: puja.name,
            date: date,
            slot: slot,
            userId: user?.phoneNumber || '',
            price: puja.price,
            dakshina: dakshina,
            totalPrice: totalAmount,
            bookingMode,
            isPaid: true
        }));
        router.push('/devotees');
    };

    const handleMockPaymentFailure = () => {
        setShowMockGateway({ visible: false, gateway: '' });
        alert('Payment Failed or Cancelled from Gateway.');
    };

    return (
        <div className={styles.container}>
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            
            {showMockGateway.visible && (
                <div className={styles.mockOverlay}>
                    <div className={styles.mockModal}>
                        <div className={styles.mockHeader}>
                            <h2>{showMockGateway.gateway === 'phonepe' ? 'PhonePe' : 'CCAvenue'} Secure Checkout</h2>
                            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>TEST ENVIRONMENT</p>
                        </div>
                        <div className={styles.mockBody}>
                            <p style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                                Paying <strong>{user?.name || user?.phoneNumber}</strong> for <strong>{puja.name}</strong>
                            </p>
                            <h3 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#10b981' }}>₹{puja.price + dakshina}</h3>
                            
                            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem' }}>
                                (Note: This is a sandbox simulation because live server-side integrations require active merchant accounts)
                            </p>
                            
                            <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                                <button 
                                    onClick={handleMockPaymentFailure}
                                    style={{ flex: 1, padding: '1rem', background: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Simulate Failure
                                </button>
                                <button 
                                    onClick={handleMockPaymentSuccess}
                                    style={{ flex: 1, padding: '1rem', background: '#ecfdf5', color: '#059669', border: '1px solid #6ee7b7', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Simulate Success
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className={styles.card}>
                <div className={styles.header}>
                    <img src="/logo.jpg" alt="Logo" className={styles.logoIcon} />
                    <h1 className={styles.headerTitle}>myTuljabhavani</h1>
                    <div className={styles.headerSubtitle}>CHECKOUT & PAYMENT</div>
                </div>

                <div className={styles.body}>
                    <h2 className={styles.sectionTitle}>Order Summary</h2>

                    <div className={styles.row}>
                        <span>Puja / Seva</span>
                        <span className={styles.value}>{puja.name}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Pujari</span>
                        <div style={{ textAlign: 'right' }}>
                            <span className={styles.value} style={{ fontWeight: 600, color: '#0f172a' }}>{siteSettings?.pujariName || 'Dhanraj Karde-Patil'}</span>
                            <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.2rem' }}>Pujari Cannot be changed</div>
                        </div>
                    </div>
                    <div className={styles.row}>
                        <span>Mode</span>
                        <span className={styles.value} style={{ color: bookingMode === 'Remote' ? '#60a5fa' : 'inherit' }}>
                            {bookingMode === 'Remote' ? 'Remote (E-Puja)' : 'Physical (In Person)'}
                        </span>
                    </div>
                    <div className={styles.row}>
                        <span>Puja / Seva Date</span>
                        <span className={styles.value}>{formatDate(date)}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Time Slot</span>
                        <div className={styles.slotValue}>
                            <span className={styles.value}>{slot}</span>
                            <span className={styles.reportingTime}>Reporting: {getReportingTime(slot)}</span>
                        </div>
                    </div>

                    <div className={styles.dakshinaSection}>
                        <h2 className={styles.sectionTitle} style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a4.5 4.5 0 0 0 0 9h5a4.5 4.5 0 0 1 0 9H6"></path></svg>
                            Pujari Greeting (Dakshina)
                        </h2>
                        
                        <div className={styles.dakshinaGrid}>
                            {[101, 251, 501].map(amount => (
                                <button
                                    key={amount}
                                    className={`${styles.dakshinaBtn} ${dakshinaType === 'preset' && dakshina === amount ? styles.dakshinaBtnActive : ''}`}
                                    onClick={() => {
                                        setDakshinaType('preset');
                                        setDakshina(amount);
                                    }}
                                >
                                    ₹{amount}
                                </button>
                            ))}
                            <button
                                className={`${styles.dakshinaBtn} ${dakshinaType === 'custom' ? styles.dakshinaBtnActive : ''}`}
                                onClick={() => setDakshinaType('custom')}
                            >
                                Custom
                            </button>
                            <button
                                className={`${styles.dakshinaBtn} ${styles.noThanksBtn} ${dakshinaType === 'none' ? styles.noThanksBtnActive : ''}`}
                                onClick={() => {
                                    setDakshinaType('none');
                                    setDakshina(0);
                                }}
                            >
                                No
                            </button>
                        </div>

                        {dakshinaType === 'custom' && (
                            <div className={styles.customInputWrapper}>
                                <span className={styles.currencyIcon} style={{ fontSize: '0.75rem' }}>₹</span>
                                <input
                                    type="number"
                                    className={styles.customInput}
                                    placeholder="Amount"
                                    value={customDakshina}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value) || 0;
                                        setCustomDakshina(val);
                                        setDakshina(val);
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <div className={styles.divider} />

                    <div className={styles.row}>
                        <div>
                            <span className={styles.totalLabel}>Total Payable</span>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                (Puja ₹{puja.price} + Dakshina ₹{dakshina})
                            </div>
                        </div>
                        <span className={styles.totalValue}>₹{puja.price + dakshina}</span>
                    </div>

                    <button
                        className={styles.payButton}
                        onClick={handlePayment}
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Processing...' : (paymentConfig?.isEnabled ? `Pay ₹${puja.price + dakshina} & Confirm` : 'Confirm Booking')}
                    </button>

                    {paymentConfig?.isEnabled && (
                        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: '#64748b' }}>
                            <p>No real money will be deducted (Test Mode)</p>
                        </div>
                    )}
                    
                    <div style={{ marginTop: '2rem', padding: '1.25rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#92400e', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                            Devotees Instructions
                        </h3>
                        <ol style={{ margin: 0, paddingLeft: '1.25rem', color: '#92400e', fontSize: '0.85rem', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <li>Abhishek Puja is performed on the original idol of Tulja Bhavani Devi. Due to this, devotees cannot stay in the Garbharuha for long.</li>
                            <li>The idol (Murti) of Tulja Bhavani Devi cannot be touched. One can Namaskar head on the silver Sinhasan.</li>
                            <li>After the Abhishek Puja is performed inside the temple, other rituals are performed outside like Oti &amp; Arti etc.</li>
                            <li>Devotees have to wait in a queue for any Abhishek Puja, it may take at least an hour to get from the Abhishek Pooja queue to the Garbharuha.</li>
                        </ol>
                    </div>
                </div>

                <div className={styles.secureFooter}>
                    <span>🔒</span> 100% Secure Payments by {paymentConfig?.activeGateway === 'phonepe' ? 'PhonePe' : paymentConfig?.activeGateway === 'ccavenue' ? 'CCAvenue' : 'Razorpay'}
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CheckoutContent />
        </Suspense>
    );
}
