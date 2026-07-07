'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getUserProfileAction, updateUserProfileAction } from '@/actions/auth';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function AccountPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        pincode: '',
        dob: '',
        isMarried: false, // Default to unmarried if not set
        anniversaryDate: '',
    });

    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        if (user?.phoneNumber) {
            loadProfile();
        }
    }, [user]);

    async function loadProfile() {
        if (!user) return;
        setLoading(true);
        const res = await getUserProfileAction();
        if (res.success && res.user) {
            setFormData({
                name: res.user.name || '',
                addressLine1: res.user.addressLine1 || '',
                addressLine2: res.user.addressLine2 || '',
                city: res.user.city || '',
                pincode: res.user.pincode || '',
                dob: res.user.dob || '',
                isMarried: res.user.isMarried || false,
                anniversaryDate: res.user.anniversaryDate || '',
            });
        }
        setLoading(false);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const res = await updateUserProfileAction(
            formData.name,
            formData.addressLine1,
            formData.addressLine2,
            formData.city,
            formData.pincode,
            formData.dob,
            formData.isMarried,
            formData.isMarried ? formData.anniversaryDate : undefined // Only send if married
        );

        if (res.success) {
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
        } else {
            setMessage({ type: 'error', text: res.error || 'Failed to update' });
        }
        setSaving(false);
    }

    if (!user) {
        return <div className={styles.container}>Please log in to view specific page.</div>;
    }

    if (loading) {
        return <div className={styles.container}>Loading profile...</div>;
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>My Profile</h1>

            <div className={styles.card}>
                <div className={styles.phoneSection}>
                    <span className={styles.label}>Phone Number</span>
                    <span className={styles.phoneNumber}>{user.phoneNumber}</span>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Full Name</label>
                        <input
                            type="text"
                            className={styles.input}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Enter your full name"
                            required
                        />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Date of Birth</label>
                            <input
                                type="date"
                                className={styles.input}
                                value={formData.dob}
                                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Marital Status</label>
                        <div className={styles.radioGroup}>
                            <label className={styles.radioLabel}>
                                <input
                                    type="radio"
                                    name="maritalStatus"
                                    checked={!formData.isMarried}
                                    onChange={() => setFormData({ ...formData, isMarried: false })}
                                />
                                Unmarried
                            </label>
                            <label className={styles.radioLabel}>
                                <input
                                    type="radio"
                                    name="maritalStatus"
                                    checked={formData.isMarried}
                                    onChange={() => setFormData({ ...formData, isMarried: true })}
                                />
                                Married
                            </label>
                        </div>
                    </div>

                    {formData.isMarried && (
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Marriage Anniversary</label>
                            <input
                                type="date"
                                className={styles.input}
                                value={formData.anniversaryDate}
                                onChange={(e) => setFormData({ ...formData, anniversaryDate: e.target.value })}
                                required
                            />
                        </div>
                    )}

                    <div className={styles.divider}>Address Details</div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Address Line 1</label>
                        <input
                            type="text"
                            className={styles.input}
                            value={formData.addressLine1}
                            onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                            placeholder="House No, Building, Area"
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Address Line 2 (Optional)</label>
                        <input
                            type="text"
                            className={styles.input}
                            value={formData.addressLine2}
                            onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })}
                            placeholder="Landmark, Road, etc."
                        />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>City</label>
                            <input
                                type="text"
                                className={styles.input}
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                placeholder="City"
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Pincode</label>
                            <input
                                type="text"
                                className={styles.input}
                                value={formData.pincode}
                                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                                placeholder="123456"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                required
                            />
                        </div>
                    </div>


                    {message && (
                        <div className={`${styles.message} ${styles[message.type]}`}>
                            {message.text}
                        </div>
                    )}

                    <Button type="submit" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </form>
            </div>
        </div>
    );
}
