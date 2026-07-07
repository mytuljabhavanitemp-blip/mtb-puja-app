'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { setUserNameAction } from '@/actions/auth';
import styles from './LoginModal.module.css';

export function LoginModal() {
    const { isLoginOpen, closeLogin, login, updateUser } = useAuth();
    const [step, setStep] = useState<'PHONE' | 'OTP' | 'NAME'>('PHONE');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [userName, setUserName] = useState('');
    const [otp, setOtp] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isLoginOpen) return null;

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (phoneNumber.length < 10) {
            setError('Please enter a valid mobile number');
            return;
        }
        setError('');
        setIsLoading(true);
        // Mock API call
        setTimeout(() => {
            setIsLoading(false);
            setStep('OTP');
        }, 1000);
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length !== 4) {
            setError('Please enter a 4-digit OTP');
            return;
        }

        if (otp !== '1234') {
            setError('Invalid OTP. Try 1234');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const res = await login(phoneNumber, acceptedTerms);
            
            if (res.success) {
                if (res.isNewUser) {
                    setStep('NAME');
                } else {
                    setPhoneNumber('');
                    setOtp('');
                    setStep('PHONE');
                }
            } else if (res.requireTerms) {
                setError('Please agree to the Terms and Conditions to continue.');
            } else {
                setError('Login failed. Please try again.');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSetName = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userName.trim()) {
            setError('Please enter your name');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const res = await setUserNameAction(phoneNumber, userName.trim());
            if (res.success) {
                updateUser({ name: userName.trim() });
                setPhoneNumber('');
                setOtp('');
                setUserName('');
                setStep('PHONE');
                closeLogin();
            } else {
                setError('Failed to save name. Please try again.');
            }
        } catch {
            setError('Something went wrong.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <button className={styles.closeButton} onClick={closeLogin}>×</button>

                {/* Header */}
                <div className={styles.header}>
                    <img src="/logo.jpg" alt="Logo" className={styles.logoIcon} />
                    <h2 className={styles.brandName}>myTuljabhavani</h2>
                    <span className={styles.subtitle}>POOJA & ABHISHEKAM BOOKING</span>
                </div>

                {/* Body */}
                <div className={styles.body}>
                    <h3 className={styles.welcomeTitle}>
                        {step === 'PHONE' ? 'Welcome Back' : step === 'OTP' ? 'Verify OTP' : 'Welcome!'}
                    </h3>
                    <p className={styles.welcomeSub}>
                        {step === 'PHONE'
                            ? 'Enter your mobile number to sign in or create an account.'
                            : step === 'OTP'
                            ? `Enter the OTP sent to ${phoneNumber}`
                            : 'Please enter your name to complete registration.'}
                    </p>

                    {step === 'PHONE' ? (
                        <form onSubmit={handleSendOtp}>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Mobile Number</label>
                                <div className={styles.inputWrapper}>
                                    <span className={styles.prefix}>IN +91</span>
                                    <input
                                        className={styles.input}
                                        type="tel"
                                        placeholder="98765 43210"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    />
                                </div>
                                {error && <p className={styles.error}>{error}</p>}
                                
                                <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                                    <input 
                                        type="checkbox" 
                                        id="terms" 
                                        checked={acceptedTerms}
                                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                                        style={{ marginTop: '0.25rem', width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    <label htmlFor="terms" style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.4', cursor: 'pointer' }}>
                                        I am aware and agree to all the <a href="/terms" target="_blank" style={{ color: '#1e3a8a', fontWeight: 600, textDecoration: 'underline' }}>Terms and Conditions</a> of myTuljabhavani.
                                    </label>
                                </div>
                            </div>
                            <button type="submit" className={styles.actionButton} disabled={isLoading}>
                                {isLoading ? 'Sending...' : 'Get OTP'}
                            </button>
                        </form>
                    ) : step === 'OTP' ? (
                        <form onSubmit={handleVerifyOtp}>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Enter OTP</label>
                                <div className={styles.inputWrapper}>
                                    <input
                                        className={styles.input}
                                        type="text"
                                        placeholder="XXXX"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                        autoFocus
                                        style={{ textAlign: 'center', letterSpacing: '0.5rem', fontSize: '1.2rem' }}
                                    />
                                </div>
                                <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem', textAlign: 'center' }}>
                                    Hint: Use 1234
                                </p>
                                {error && <p className={styles.error} style={{ textAlign: 'center' }}>{error}</p>}
                            </div>
                            <button type="submit" className={styles.actionButton} disabled={isLoading}>
                                {isLoading ? 'Verifying...' : 'Verify'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep('PHONE')}
                                style={{ background: 'none', border: 'none', color: '#1e3a8a', width: '100%', marginTop: '1rem', cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                                Change Number
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleSetName}>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Your Name</label>
                                <div className={styles.inputWrapper}>
                                    <input
                                        className={styles.input}
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={userName}
                                        onChange={(e) => setUserName(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                {error && <p className={styles.error}>{error}</p>}
                            </div>
                            <button type="submit" className={styles.actionButton} disabled={isLoading}>
                                {isLoading ? 'Saving...' : 'Continue'}
                            </button>
                        </form>
                    )}

                    <p className={styles.footerText}>
                        By continuing, you agree to our <a href="/terms" target="_blank" className={styles.link}>Terms of Service</a> & <a href="#" className={styles.link}>Privacy Policy</a>
                    </p>
                </div>

                {/* Secure Footer */}
                <div className={styles.secureFooter}>
                    <span>🔒</span> 100% Secure Login
                </div>
            </div>
        </div>
    );
}
