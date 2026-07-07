'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './AdminLayout.module.css';
import { useEffect, useState } from 'react';
import { checkAdminSessionAction, logoutAdminAction } from '@/actions/admin';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [isAdmin, setIsAdmin] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            if (pathname === '/admin') {
                setIsChecking(false);
                return;
            }

            const sessionValid = await checkAdminSessionAction();
            if (!sessionValid) {
                router.replace('/admin');
            } else {
                setIsAdmin(true);
                setIsChecking(false);
            }
        };

        checkAuth();
    }, [pathname, router]);

    const handleLogout = async () => {
        await logoutAdminAction();
        setIsAdmin(false);
        router.replace('/admin');
    };

    if (isChecking) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#6b7280' }}>Verifying admin access...</div>;
    }

    if (pathname === '/admin') {
        return children;
    }

    if (!isAdmin) {
        return null;
    }

    const links = [
        { href: '/admin/dashboard', label: 'Dashboard' },
        { href: '/admin/pujas', label: 'Manage Pujas' },
        { href: '/admin/group-pujas', label: 'Group Pujas' }, // Added Group Pujas link
        { href: '/admin/calendar', label: 'Calendar' },
        { href: '/admin/bookings', label: 'Bookings' },
        { href: '/admin/reviews', label: 'Reviews' }, // Added Reviews link
        { href: '/admin/users', label: 'Users' },
        { href: '/admin/settings', label: 'Settings' },
    ];

    return (
        <div className={styles.container}>
            <aside className={styles.sidebar}>
                <div className={styles.logo}>🛡️ Admin</div>
                <nav className={styles.nav}>
                    {links.map(link => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`${styles.link} ${pathname === link.href ? styles.active : ''}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
                <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
            </aside>
            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}
