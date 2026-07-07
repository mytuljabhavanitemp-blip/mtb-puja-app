'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from './ui/Button';
import styles from './Header.module.css';
import { useAuth } from '@/context/AuthContext';

export function Header() {
    const { user, openLogin, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const pathname = usePathname();

    // Close menus when route changes
    useEffect(() => {
        setIsMenuOpen(false);
        setIsUserMenuOpen(false);
    }, [pathname]);

    const UserMenu = ({ isMobile = false }) => {
        if (!user) {
            return (
                <Button variant="outline" onClick={openLogin} className={styles.iconBtn} title="Login">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </Button>
            );
        }

        return (
            <div
                className={`${styles.userMenuContainer} ${isMobile ? styles.mobileUserMenu : ''}`}
                onMouseEnter={() => !isMobile && setIsUserMenuOpen(true)}
                onMouseLeave={() => !isMobile && setIsUserMenuOpen(false)}
            >
                <button
                    className={styles.iconBtn}
                    onClick={() => isMobile && setIsUserMenuOpen(!isUserMenuOpen)}
                    aria-label="User menu"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </button>

                {(isUserMenuOpen || !isMobile) && (
                    <div className={`${styles.dropdown} ${isUserMenuOpen ? styles.dropdownVisible : ''}`}>
                        <Link href="/account" className={styles.dropdownItem}>
                            My Profile
                        </Link>
                        <button onClick={logout} className={`${styles.dropdownItem} ${styles.logoutBtn}`}>
                            Logout
                        </button>
                    </div>
                )}
            </div>
        );
    };

    const NavLinks = () => (
        <>
            <Link href="/" className={styles.link}>Home</Link>
            <Link href="/reviews" className={styles.link}>Reviews</Link>
            <Link href="/#pujas" className={styles.link}>Pujas</Link>
            <Link href="/dashboard" className={styles.link}>My Bookings</Link>
        </>
    );

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <Link href="/" className={styles.logo}>
                    <img src="/logo.jpg" alt="Logo" className={styles.logoIcon} />
                    <span>myTuljabhavani</span>
                </Link>

                {/* Desktop Nav */}
                <nav className={styles.desktopNav}>
                    <NavLinks />
                    <UserMenu />
                </nav>

                <div className={styles.mobileActions}>
                    <UserMenu isMobile />
                    {/* Mobile Menu Button */}
                    <button
                        className={styles.hamburger}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        <div className={`${styles.bar} ${isMenuOpen ? styles.open : ''}`} />
                        <div className={`${styles.bar} ${isMenuOpen ? styles.open : ''}`} />
                        <div className={`${styles.bar} ${isMenuOpen ? styles.open : ''}`} />
                    </button>
                </div>

                {/* Mobile Nav Overlay */}
                <div className={`${styles.mobileNav} ${isMenuOpen ? styles.open : ''}`}>
                    <NavLinks />
                </div>
            </div>
        </header>
    );
}
