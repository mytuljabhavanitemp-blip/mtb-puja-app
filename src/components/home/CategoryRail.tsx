'use client';

import styles from './CategoryRail.module.css';

const CATEGORIES = [
    { name: 'Daily Puja', icon: '🌼' },
    { name: 'Ganesh', icon: '🐘' },
    { name: 'Havan', icon: '🔥' },
    { name: 'Wedding', icon: '💒' },
    { name: 'Festival', icon: '🎉' },
    { name: 'Dosha', icon: '🌑' },
];

export function CategoryRail() {
    return (
        <section className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Categories</h2>
                <button className={styles.seeAll}>See All</button>
            </div>
            <div className={styles.scrollArea}>
                {CATEGORIES.map((cat, index) => (
                    <div key={index} className={styles.item}>
                        <div className={styles.circle}>
                            {/* In real app, these would be images */}
                            <span style={{ fontSize: '1.5rem' }}>{cat.icon}</span>
                        </div>
                        <span className={styles.name}>{cat.name}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
