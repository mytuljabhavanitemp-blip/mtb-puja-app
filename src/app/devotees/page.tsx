'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { createBookingAction } from '@/actions/bookings';
import { Devotee, RemoteDetails } from '@/lib/db';
import styles from './page.module.css';

const EMPTY_DEVOTEE = (): Devotee => ({
    name: '',
    gender: 'Male',
    age: 0,
    aadharNumber: ''
});

const EMPTY_REMOTE = (): RemoteDetails => ({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pin: '',
    state: ''
});

function DevoteesContent() {
    const router = useRouter();
    const [bookingData, setBookingData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // State for Physical Mode (Multiple Devotees)
    const [devotees, setDevotees] = useState<Devotee[]>([EMPTY_DEVOTEE()]);
    
    // State for Remote Mode (Shipping & Sankalp Details)
    const [remoteDetails, setRemoteDetails] = useState<RemoteDetails>(EMPTY_REMOTE());

    useEffect(() => {
        const pending = sessionStorage.getItem('booking_pending');
        if (!pending) {
            router.push('/');
            return;
        }
        try {
            setBookingData(JSON.parse(pending));
        } catch {
            router.push('/');
        }
    }, [router]);

    const isRemote = bookingData?.bookingMode === 'Remote';

    // --- Physical Actions ---
    const addMember = () => {
        if (devotees.length < 5) {
            setDevotees(prev => [...prev, EMPTY_DEVOTEE()]);
        }
    };
    const removeMember = (index: number) => {
        if (devotees.length > 1) {
            setDevotees(prev => prev.filter((_, i) => i !== index));
        }
    };
    const updateMember = (index: number, field: keyof Devotee, value: string | number) => {
        setDevotees(prev => prev.map((d, i) => i === index ? { ...d, [field]: value } : d));
    };
    const maskAadhar = (value: string) => {
        const digits = value.replace(/\D/g, '').slice(0, 12);
        const parts = [];
        for (let i = 0; i < digits.length; i += 4) {
            parts.push(digits.slice(i, i + 4));
        }
        return parts.join('-');
    };

    // --- Remote Actions ---
    const updateRemote = (field: keyof RemoteDetails, value: string) => {
        setRemoteDetails(prev => ({ ...prev, [field]: value }));
    };

    // --- Submit Logic ---
    const validateAndSubmit = async (skipDevotees: boolean = false) => {
        if (!bookingData) return;
        setError('');

        if (!skipDevotees) {
            if (isRemote) {
                // Validate Remote Details
                if (!remoteDetails.name.trim() || !remoteDetails.phone.trim() || !remoteDetails.address.trim() || !remoteDetails.city.trim() || !remoteDetails.pin.trim() || !remoteDetails.state.trim()) {
                    setError('Please fill in all mandatory fields for E-Puja instructions.');
                    return;
                }
            } else {
                // Validate Devotee Entries
                for (let i = 0; i < devotees.length; i++) {
                    const d = devotees[i];
                    if (!d.name.trim()) {
                        setError(`Devotee ${i + 1}: Name is required.`);
                        return;
                    }
                    if (!d.age || d.age < 1 || d.age > 120) {
                        setError(`Devotee ${i + 1}: Please enter a valid age.`);
                        return;
                    }
                    const aadharDigits = d.aadharNumber.replace(/\D/g, '');
                    if (aadharDigits.length !== 12) {
                        setError(`Devotee ${i + 1}: Aadhar number must be exactly 12 digits.`);
                        return;
                    }
                }
            }
        }

        setIsLoading(true);

        try {
            const finalBookingData = { ...bookingData };
            // Remove the temporary bookingMode and isPaid from the root spreading so it doesn't conflict
            delete finalBookingData.bookingMode; 
            delete finalBookingData.isPaid;

            const res = await createBookingAction(
                finalBookingData, 
                (!isRemote && !skipDevotees) ? devotees : [], 
                bookingData.bookingMode,
                (isRemote && !skipDevotees) ? remoteDetails : undefined,
                bookingData.isPaid,
                bookingData.dakshina
            );

            if (res.booking) {
                sessionStorage.removeItem('booking_pending');
                sessionStorage.removeItem('checkout_session');
                alert("Your booking is confirmed! Status will update within 45 minutes.");
                router.push('/dashboard');
            }
        } catch (err: any) {
            setError(err.message || 'Booking failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!bookingData) return <div style={{ color: '#fff', textAlign: 'center', padding: '2rem' }}>Loading...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                {/* Header */}
                <div className={styles.header}>
                    <img src="/logo.jpg" alt="Logo" className={styles.logoIcon} />
                    <h1 className={styles.headerTitle}>myTuljabhavani</h1>
                    <div className={styles.headerSubtitle}>
                        {isRemote ? 'E-PUJA (REMOTE) DETAILS' : 'DEVOTEE REGISTRATION'}
                    </div>
                </div>

                {/* Body */}
                <div className={styles.body}>
                    {isRemote ? (
                        <>
                            <h2 className={styles.sectionTitle}>Sankalp & Delivery Details</h2>
                            <p className={styles.sectionSub}>
                                Please provide the details for the puja sankalp and the address where we should deliver the Prasad.
                            </p>

                            <div className={styles.memberCard}>
                                <div className={styles.grid}>
                                    <div className={`${styles.field} ${styles.fullWidth}`}>
                                        <label className={styles.label}>Devotee Name (For Sankalp) *</label>
                                        <input
                                            className={styles.input}
                                            type="text"
                                            placeholder="e.g. Ramesh Sharma"
                                            value={remoteDetails.name}
                                            onChange={e => updateRemote('name', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label}>Phone Number *</label>
                                        <input
                                            className={styles.input}
                                            type="text"
                                            placeholder="e.g. 9876543210"
                                            value={remoteDetails.phone}
                                            onChange={e => updateRemote('phone', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label}>Email Address</label>
                                        <input
                                            className={styles.input}
                                            type="email"
                                            placeholder="e.g. ramesh@gmail.com"
                                            value={remoteDetails.email}
                                            onChange={e => updateRemote('email', e.target.value)}
                                        />
                                    </div>
                                    <div className={`${styles.field} ${styles.fullWidth}`}>
                                        <label className={styles.label}>Full Delivery Address *</label>
                                        <input
                                            className={styles.input}
                                            type="text"
                                            placeholder="House No., Street Name, Landmark"
                                            value={remoteDetails.address}
                                            onChange={e => updateRemote('address', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label}>City *</label>
                                        <input
                                            className={styles.input}
                                            type="text"
                                            placeholder="e.g. Mumbai"
                                            value={remoteDetails.city}
                                            onChange={e => updateRemote('city', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label}>PIN Code *</label>
                                        <input
                                            className={styles.input}
                                            type="text"
                                            placeholder="e.g. 400001"
                                            value={remoteDetails.pin}
                                            onChange={e => updateRemote('pin', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label}>State *</label>
                                        <input
                                            className={styles.input}
                                            type="text"
                                            placeholder="e.g. Maharashtra"
                                            value={remoteDetails.state}
                                            onChange={e => updateRemote('state', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2 className={styles.sectionTitle}>Add Devotee Details</h2>
                            <p className={styles.sectionSub}>
                                Add the names of the people attending the puja physically. You can add up to 5 members.
                            </p>

                            {/* Devotee Forms */}
                            {devotees.map((devotee, index) => (
                                <div key={index} className={styles.memberCard}>
                                    <div className={styles.memberHeader}>
                                        <span className={styles.memberLabel}>Member {index + 1}</span>
                                        {devotees.length > 1 && (
                                            <button className={styles.removeBtn} onClick={() => removeMember(index)}>
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                    <div className={styles.grid}>
                                        <div className={`${styles.field} ${styles.fullWidth}`}>
                                            <label className={styles.label}>Full Name *</label>
                                            <input
                                                className={styles.input}
                                                type="text"
                                                placeholder="e.g. Ramesh Sharma"
                                                value={devotee.name}
                                                onChange={e => updateMember(index, 'name', e.target.value)}
                                            />
                                        </div>
                                        <div className={styles.field}>
                                            <label className={styles.label}>Gender *</label>
                                            <select
                                                className={styles.select}
                                                value={devotee.gender}
                                                onChange={e => updateMember(index, 'gender', e.target.value)}
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label className={styles.label}>Age *</label>
                                            <input
                                                className={styles.input}
                                                type="number"
                                                placeholder="e.g. 35"
                                                min={1}
                                                max={120}
                                                value={devotee.age || ''}
                                                onChange={e => updateMember(index, 'age', parseInt(e.target.value) || 0)}
                                            />
                                        </div>
                                        <div className={`${styles.field} ${styles.fullWidth}`}>
                                            <label className={styles.label}>Aadhar Number * (12 digits)</label>
                                            <input
                                                className={styles.input}
                                                type="text"
                                                placeholder="XXXX-XXXX-XXXX"
                                                value={devotee.aadharNumber}
                                                onChange={e => updateMember(index, 'aadharNumber', maskAadhar(e.target.value))}
                                                maxLength={14}
                                                inputMode="numeric"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Add Member Button */}
                            <button
                                className={styles.addBtn}
                                onClick={addMember}
                                disabled={devotees.length >= 5}
                            >
                                <span>+</span>
                                {devotees.length >= 5 ? 'Maximum 5 members added' : `Add Another Member (${devotees.length}/5)`}
                            </button>
                        </>
                    )}

                    <hr className={styles.divider} />

                    {error && <p className={styles.errorMsg}>{error}</p>}

                    <div className={styles.actions}>
                        <button
                            className={styles.confirmBtn}
                            onClick={() => validateAndSubmit(false)}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Confirming Booking...' : '✅ Confirm Booking'}
                        </button>
                        <button
                            className={styles.skipBtn}
                            onClick={() => validateAndSubmit(true)}
                            disabled={isLoading}
                        >
                            Skip & Confirm Booking Without Details
                        </button>
                    </div>

                    <p className={styles.notice}>
                        {isRemote 
                            ? "📦 Prasad will be shipped to this address once the puja is complete." 
                            : "🔒 Your Aadhar details are stored securely and only visible to temple administration."}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function DevoteesPage() {
    return (
        <Suspense fallback={<div style={{ color: '#fff', textAlign: 'center', padding: '2rem' }}>Loading...</div>}>
            <DevoteesContent />
        </Suspense>
    );
}
