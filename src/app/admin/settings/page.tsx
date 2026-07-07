'use client';

import { useState, useEffect } from 'react';
import { 
    getPaymentSettingsAction, updatePaymentSettingsAction,
    getSiteSettingsAction, updateSiteSettingsAction
} from '@/actions/settings';
import { PaymentConfig, SiteConfig } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function AdminSettingsPage() {
    const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
        isEnabled: false,
        activeGateway: 'razorpay',
        razorpay: { keyId: '', keySecret: '' },
        phonepe: { merchantId: '', saltKey: '', saltIndex: '', env: 'TEST' },
        ccavenue: { merchantId: '', accessCode: '', workingKey: '' }
    });
    
    const [siteConfig, setSiteConfig] = useState<SiteConfig>({
        isMaintenanceMode: false,
        isBookingsClosed: false,
        pujariName: 'Dhanraj Karde-Patil'
    });

    const [loading, setLoading] = useState(true);
    const [savingPayment, setSavingPayment] = useState(false);
    const [savingSite, setSavingSite] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        Promise.all([
            getPaymentSettingsAction(),
            getSiteSettingsAction()
        ]).then(([paymentData, siteData]) => {
            setPaymentConfig(paymentData);
            setSiteConfig(siteData);
            setLoading(false);
        });
    }, []);

    const handlePaymentToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPaymentConfig(prev => ({ ...prev, isEnabled: e.target.checked }));
    };

    const handleGatewayChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setPaymentConfig(prev => ({ ...prev, activeGateway: e.target.value as any }));
    };

    const handleNestedPaymentChange = (gateway: string, field: string, value: string) => {
        setPaymentConfig(prev => ({
            ...prev,
            [gateway]: {
                ...(prev as any)[gateway],
                [field]: value
            }
        }));
    };

    const handleSiteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setSiteConfig(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSavePayment = async () => {
        setSavingPayment(true);
        try {
            await updatePaymentSettingsAction(paymentConfig);
            setMessage('Payment Settings saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Failed to save payment settings.');
        } finally {
            setSavingPayment(false);
        }
    };

    const handleSaveSite = async () => {
        setSavingSite(true);
        try {
            await updateSiteSettingsAction(siteConfig);
            setMessage('General Settings saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Failed to save general settings.');
        } finally {
            setSavingSite(false);
        }
    };

    if (loading) return <div className={styles.container}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>System Settings</h1>
            
            {message && <div className={styles.message} style={{ marginBottom: '1rem' }}>{message}</div>}

            {/* General Settings */}
            <div className={styles.card} style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>General Settings</h2>
                
                <div className={styles.section} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div>
                        <label className={styles.label} style={{ marginBottom: '0.25rem', color: '#f5a524' }}>Maintenance Mode</label>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>Turn off the entire website for users. Only admins will be able to access the admin panel.</p>
                    </div>
                    <label className={styles.switch}>
                        <input
                            type="checkbox"
                            name="isMaintenanceMode"
                            checked={siteConfig.isMaintenanceMode}
                            onChange={handleSiteChange}
                        />
                        <span className={styles.slider} style={{ background: siteConfig.isMaintenanceMode ? '#f5a524' : '#334155' }}></span>
                    </label>
                </div>

                <div className={styles.section} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div>
                        <label className={styles.label} style={{ marginBottom: '0.25rem', color: '#f31260' }}>Temporarily Close Bookings</label>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>Prevent users from making new bookings. The rest of the website remains accessible.</p>
                    </div>
                    <label className={styles.switch}>
                        <input
                            type="checkbox"
                            name="isBookingsClosed"
                            checked={siteConfig.isBookingsClosed}
                            onChange={handleSiteChange}
                        />
                        <span className={styles.slider} style={{ background: siteConfig.isBookingsClosed ? '#f31260' : '#334155' }}></span>
                    </label>
                </div>

                <div className={styles.section} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div>
                        <label className={styles.label} style={{ marginBottom: '0.25rem', color: 'var(--color-saffron)' }}>Show Scrolling Notice</label>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>Display a moving marquee at the top of the homepage for updates and offers.</p>
                    </div>
                    <label className={styles.switch}>
                        <input
                            type="checkbox"
                            name="showNotice"
                            checked={siteConfig.showNotice}
                            onChange={handleSiteChange}
                        />
                        <span className={styles.slider} style={{ background: siteConfig.showNotice ? 'var(--color-saffron)' : '#334155' }}></span>
                    </label>
                </div>

                <div className={styles.formGroup} style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>
                    <label className={styles.label}>Notice Line 1 (Main Update)</label>
                    <input
                        type="text"
                        name="noticeText"
                        value={siteConfig.noticeText}
                        onChange={handleSiteChange}
                        className={styles.input}
                        placeholder="e.g. Special 10% discount on Abhishek Puja!"
                    />
                </div>

                <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
                    <label className={styles.label}>Notice Line 2 (Secondary Offer/Notice)</label>
                    <input
                        type="text"
                        name="noticeText2"
                        value={siteConfig.noticeText2}
                        onChange={handleSiteChange}
                        className={styles.input}
                        placeholder="e.g. Temple timings updated to 6 AM - 9 PM"
                    />
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>Both notices will scroll together, separated by ✦ symbols.</p>
                </div>

                <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
                    <label className={styles.label}>Hereditary Pujari Name</label>
                    <input
                        type="text"
                        name="pujariName"
                        value={siteConfig.pujariName}
                        onChange={handleSiteChange}
                        className={styles.input}
                        placeholder="Dhanraj Karde-Patil"
                    />
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>This name will be displayed as the designated Pujari on all bookings/receipts.</p>
                </div>

                <div className={styles.actions}>
                    <Button onClick={handleSaveSite} disabled={savingSite}>
                        {savingSite ? 'Saving...' : 'Save General Settings'}
                    </Button>
                </div>
            </div>

            {/* Payment Settings */}
            <div className={styles.card}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>Payment Gateway Settings</h2>
                
                <div className={styles.section} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <label className={styles.label} style={{ margin: 0 }}>Enable Payment Gateway</label>
                    <label className={styles.switch}>
                        <input
                            type="checkbox"
                            checked={paymentConfig.isEnabled}
                            onChange={handlePaymentToggle}
                        />
                        <span className={styles.slider}></span>
                    </label>
                </div>

                <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
                    <label className={styles.label}>Select Active Gateway</label>
                    <select 
                        value={paymentConfig.activeGateway} 
                        onChange={handleGatewayChange}
                        className={styles.input}
                        style={{ background: '#1e293b', color: 'white' }}
                    >
                        <option value="razorpay">Razorpay</option>
                        <option value="phonepe">PhonePe</option>
                        <option value="ccavenue">CCAvenue</option>
                    </select>
                </div>

                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#94a3b8' }}>
                        {paymentConfig.activeGateway.toUpperCase()} Configuration
                    </h3>

                    {paymentConfig.activeGateway === 'razorpay' && (
                        <>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Razorpay Key ID</label>
                                <input
                                    type="text"
                                    value={paymentConfig.razorpay.keyId}
                                    onChange={(e) => handleNestedPaymentChange('razorpay', 'keyId', e.target.value)}
                                    className={styles.input}
                                    placeholder="rzp_test_..."
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Razorpay Key Secret</label>
                                <input
                                    type="password"
                                    value={paymentConfig.razorpay.keySecret}
                                    onChange={(e) => handleNestedPaymentChange('razorpay', 'keySecret', e.target.value)}
                                    className={styles.input}
                                    placeholder="Secret Key"
                                />
                            </div>
                        </>
                    )}

                    {paymentConfig.activeGateway === 'phonepe' && (
                        <>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Merchant ID</label>
                                <input
                                    type="text"
                                    value={paymentConfig.phonepe.merchantId}
                                    onChange={(e) => handleNestedPaymentChange('phonepe', 'merchantId', e.target.value)}
                                    className={styles.input}
                                    placeholder="PID..."
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Salt Key</label>
                                <input
                                    type="password"
                                    value={paymentConfig.phonepe.saltKey}
                                    onChange={(e) => handleNestedPaymentChange('phonepe', 'saltKey', e.target.value)}
                                    className={styles.input}
                                    placeholder="XXXX-XXXX-XXXX"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Salt Index</label>
                                <input
                                    type="text"
                                    value={paymentConfig.phonepe.saltIndex}
                                    onChange={(e) => handleNestedPaymentChange('phonepe', 'saltIndex', e.target.value)}
                                    className={styles.input}
                                    placeholder="1"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Environment</label>
                                <select
                                    value={paymentConfig.phonepe.env}
                                    onChange={(e) => handleNestedPaymentChange('phonepe', 'env', e.target.value)}
                                    className={styles.input}
                                    style={{ background: '#1e293b', color: 'white' }}
                                >
                                    <option value="TEST">TEST (UAT)</option>
                                    <option value="PROD">PROD (Live)</option>
                                </select>
                            </div>
                        </>
                    )}

                    {paymentConfig.activeGateway === 'ccavenue' && (
                        <>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Merchant ID</label>
                                <input
                                    type="text"
                                    value={paymentConfig.ccavenue.merchantId}
                                    onChange={(e) => handleNestedPaymentChange('ccavenue', 'merchantId', e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Access Code</label>
                                <input
                                    type="text"
                                    value={paymentConfig.ccavenue.accessCode}
                                    onChange={(e) => handleNestedPaymentChange('ccavenue', 'accessCode', e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Working Key</label>
                                <input
                                    type="password"
                                    value={paymentConfig.ccavenue.workingKey}
                                    onChange={(e) => handleNestedPaymentChange('ccavenue', 'workingKey', e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                        </>
                    )}
                </div>

                <div className={styles.actions}>
                    <Button onClick={handleSavePayment} disabled={savingPayment}>
                        {savingPayment ? 'Saving...' : 'Save Payment Settings'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
