'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './BottomNav.module.css';

export function BottomNav() {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <nav className={styles.nav}>
            <Link href="/" className={`${styles.item} ${isActive('/') ? styles.active : ''}`}>
                <span className={styles.icon}>{isActive('/') ? '🏠' : '🛖'}</span>
                <span className={styles.label}>Home</span>
            </Link>
            <Link href="/dashboard" className={`${styles.item} ${isActive('/dashboard') ? styles.active : ''}`}>
                <span className={styles.icon}>{isActive('/dashboard') ? '📅' : '🗓️'}</span>
                <span className={styles.label}>Bookings</span>
            </Link>
            <Link href="/consult" className={`${styles.item} ${isActive('/consult') ? styles.active : ''}`}>
                <span className={styles.icon}>💬</span>
                <span className={styles.label}>Consult</span>
            </Link>
            <Link href="/account" className={`${styles.item} ${isActive('/account') ? styles.active : ''}`}>
                <span className={styles.icon}>{isActive('/account') ? '👤' : '😐'}</span>
                <span className={styles.label}>Profile</span>
            </Link>
            {/* FAB style center button could be added here */}
            <div className={styles.fabContainer}>
                <button className={styles.fab}>+</button>
            </div>
        </nav>
    );
}
