'use client';

import { useAuth } from '@/context/AuthContext';
import styles from './HomeHeader.module.css';

export function HomeHeader() {
    const { user } = useAuth();
    const userName = user?.name?.split(' ')[0] || 'Devotee';

    return (
        <header className={styles.header}>
            <div className={styles.left}>
                <div className={styles.avatar}>
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                </div>
                <div>
                    <div className={styles.location}>
                        Mumbai, India <span className={styles.downArrow}>▼</span>
                    </div>
                    <h1 className={styles.greeting}>
                        Namaste, {userName} <span className={styles.hands}>🙏</span>
                    </h1>
                </div>
            </div>
            <div className={styles.right}>
                <button className={styles.bellBtn}>
                    🔔
                </button>
            </div>
        </header>
    );
}
