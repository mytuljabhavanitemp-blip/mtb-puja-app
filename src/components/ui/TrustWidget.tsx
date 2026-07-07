import { Star } from 'lucide-react';
import styles from './TrustWidget.module.css';

export function TrustWidget() {
    return (
        <div className={styles.container}>
            <div className={styles.avatarGroup}>
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop" alt="User" className={styles.avatar} style={{ zIndex: 1 }} />
                <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop" alt="User" className={styles.avatar} style={{ zIndex: 2 }} />
                <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop" alt="User" className={styles.avatar} style={{ zIndex: 3 }} />
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop" alt="User" className={styles.avatar} style={{ zIndex: 4 }} />
            </div>
            <div className={styles.ratingSection}>
                <div className={styles.stars}>
                    <Star size={18} fill="#FACC15" color="#FACC15" />
                    <Star size={18} fill="#FACC15" color="#FACC15" />
                    <Star size={18} fill="#FACC15" color="#FACC15" />
                    <Star size={18} fill="#FACC15" color="#FACC15" />
                    <Star size={18} fill="#FACC15" color="#FACC15" />
                    <p className={styles.ratingValue}>5.0</p>
                </div>
                <p className={styles.trustText}>
                    Trusted by <span className={styles.trustCount}>100,000+</span> users
                </p>
            </div>
        </div>
    );
}
