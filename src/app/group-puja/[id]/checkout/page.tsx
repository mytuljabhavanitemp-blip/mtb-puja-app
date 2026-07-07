'use client';

import { useState, useEffect, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { getGroupPujaByIdAction, joinGroupPujaAction } from '@/actions/groupPujas';
import { GroupPujaEvent, Package } from '@/lib/db';
import styles from './page.module.css';

export default function GroupPujaCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, openLogin, loading: authLoading } = useAuth();
    
    const selectedPkgIndex = Number(searchParams.get('pkg'));
    const [event, setEvent] = useState<GroupPujaEvent | null>(null);
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [pin, setPin] = useState('');

    useEffect(() => {
        getGroupPujaByIdAction(id).then(data => {
            if (data) {
                setEvent(data);
                const pkg = data.packages[selectedPkgIndex] || data.packages[0];
                setSelectedPackage(pkg);
            }
            setLoading(false);
        });
    }, [id, selectedPkgIndex]);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setPhone(user.phoneNumber || '');
            setAddress(user.addressLine1 ? `${user.addressLine1}${user.addressLine2 ? ', ' + user.addressLine2 : ''}` : '');
            setCity(user.city || '');
            // state is not in user model typically, but pin is
            setPin(user.pincode || '');
        }
    }, [user]);

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            openLogin();
            return;
        }
        if (!event || !selectedPackage) return;

        setIsSubmitting(true);
        try {
            // Re-fetch event to check latest status
            const currentEvent = await getGroupPujaByIdAction(id);
            if (!currentEvent || currentEvent.status !== 'Upcoming') {
                alert('This puja is no longer accepting participations.');
                router.push(`/group-puja/${id}`);
                return;
            }

            const remoteDetails = {
                name,
                phone,
                email: '', // Not collected currently
                address,
                city,
                state,
                pin
            };

            const result = await joinGroupPujaAction(event, selectedPackage, user.phoneNumber, remoteDetails);
            if (result.success) {
                alert('Participation confirmed! You can now view this in your dashboard.');
                router.push('/dashboard');
            } else {
                alert('Failed to confirm participation. Please try again.');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('An error occurred during checkout.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || authLoading) return <div className={styles.container}>Loading checkout...</div>;
    if (!event || !selectedPackage) return <div className={styles.container}>Invalid checkout session</div>;

    if (!user) {
        return (
            <div className={styles.container} style={{ textAlign: 'center' }}>
                <h1 className={styles.title}>Please Login</h1>
                <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>You need to be logged in to participate in the group puja.</p>
                <Button onClick={openLogin}>Login / Register</Button>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Confirm Participation</h1>
            
            <div className={styles.summaryCard}>
                <div className={styles.eventInfo}>
                    <img src={event.imageUrl} alt={event.title} className={styles.miniImage} />
                    <div>
                        <h2 className={styles.eventName}>{event.title}</h2>
                        <div className={styles.eventDate}>
                            📅 {new Date(event.scheduledTime).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </div>
                    </div>
                </div>
                
                <div className={styles.packageSummary}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: '#f8fafc' }}>
                        <span>{selectedPackage.name}</span>
                        <span style={{ color: '#f97316' }}>₹{selectedPackage.price}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                        {selectedPackage.description}
                    </p>
                </div>
            </div>

            <form className={styles.checkoutForm} onSubmit={handleCheckout}>
                <h3 className={styles.sectionTitle}>Prasad Delivery Details</h3>
                
                <div className={styles.formGroup}>
                    <label className={styles.label}>Devotee Name</label>
                    <input 
                        type="text" 
                        className={styles.input}
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Enter full name"
                    />
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Phone Number</label>
                    <input 
                        type="text" 
                        className={styles.input}
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="Contact number"
                    />
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Full Address (House No, Street)</label>
                    <input 
                        type="text" 
                        className={styles.input}
                        required
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        placeholder="Enter complete address"
                    />
                </div>

                <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>City</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            required
                            value={city}
                            onChange={e => setCity(e.target.value)}
                            placeholder="City"
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>State</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            required
                            value={state}
                            onChange={e => setState(e.target.value)}
                            placeholder="State"
                        />
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>PIN Code</label>
                    <input 
                        type="text" 
                        className={styles.input}
                        required
                        value={pin}
                        onChange={e => setPin(e.target.value)}
                        placeholder="6-digit PIN code"
                    />
                </div>

                <div className={styles.totalRow}>
                    <span>Total Amount:</span>
                    <span className={styles.totalPrice}>₹{selectedPackage.price}</span>
                </div>

                <Button 
                    type="submit" 
                    fullWidth 
                    disabled={isSubmitting}
                    style={{ marginTop: '1rem' }}
                >
                    {isSubmitting ? 'Confirming...' : 'Confirm & Join Puja'}
                </Button>
            </form>
        </div>
    );
}
