'use client';

import styles from './OfferBanner.module.css';

export function OfferBanner() {
    return (
        <div className={styles.container}>
            <div className={styles.banner}>
                <div className={styles.tag}>SPECIAL OFFER</div>
                <h2 className={styles.title}>Book 3 Poojas & Get 15% Off</h2>
                <p className={styles.subtitle}>Valid for bookings made during this festive season.</p>
                <button className={styles.button}>Claim Offer</button>
            </div>
        </div>
    );
}
