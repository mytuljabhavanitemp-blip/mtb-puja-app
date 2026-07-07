import { User } from '@/lib/db';
import styles from './UserDetailsModal.module.css';
import { Button } from '@/components/ui/Button';

interface UserDetailsModalProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
}

export function UserDetailsModal({ user, isOpen, onClose }: UserDetailsModalProps) {
    if (!isOpen || !user) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Devotee Profile</h2>
                    <button className={styles.closeBtn} onClick={onClose}>&times;</button>
                </div>

                <div className={styles.content}>
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Account Information</h3>
                        <div className={styles.grid}>
                            <div className={styles.item}>
                                <label>Registered Phone</label>
                                <p>{user.phoneNumber}</p>
                            </div>
                            <div className={styles.item}>
                                <label>Member Since</label>
                                <p>{new Date(user.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                        </div>
                    </div>

                    <div className={styles.divider}></div>

                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Personal Details</h3>
                        <div className={styles.grid}>
                            <div className={styles.item}>
                                <label>Full Name</label>
                                <p>{user.name || 'Anonymous'}</p>
                            </div>
                            <div className={styles.item}>
                                <label>Date of Birth</label>
                                <p>{user.dob ? new Date(user.dob).toLocaleDateString() : 'Not Provided'}</p>
                            </div>
                            <div className={styles.item}>
                                <label>Marital Status</label>
                                <p>{user.isMarried ? 'Married' : 'Unmarried'}</p>
                            </div>
                            {user.isMarried && (
                                <div className={styles.item}>
                                    <label>Anniversary</label>
                                    <p>{user.anniversaryDate ? new Date(user.anniversaryDate).toLocaleDateString() : '-'}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles.divider}></div>

                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Consent & Legal</h3>
                        <div className={styles.grid}>
                            <div className={styles.item}>
                                <label>T&C Status</label>
                                <p>{user.termsAccepted ? (
                                    <span style={{ color: '#16a34a' }}>✅ Accepted</span>
                                ) : (
                                    <span style={{ color: '#dc2626' }}>⏳ Pending</span>
                                )}</p>
                            </div>
                            {user.termsAcceptedAt && (
                                <div className={styles.item}>
                                    <label>Accepted On</label>
                                    <p>{new Date(user.termsAcceptedAt).toLocaleString('en-IN')}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles.divider}></div>

                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Home Address</h3>
                        <div className={styles.addressBlock}>
                            <p className={styles.addressLine}>{user.addressLine1 || 'No address provided'}</p>
                            {user.addressLine2 && <p className={styles.addressLine}>{user.addressLine2}</p>}
                            {(user.city || user.pincode) && (
                                <p className={styles.addressLine}>
                                    {user.city}{user.city && user.pincode ? ' - ' : ''}{user.pincode}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className={styles.footer}>
                    <Button onClick={onClose} size="lg">Close Profile</Button>
                </div>
            </div>
        </div>
    );
}
