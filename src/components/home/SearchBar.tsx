'use client';

import styles from './SearchBar.module.css';

export function SearchBar() {
    return (
        <div className={styles.container}>
            <div className={styles.wrapper}>
                <span className={styles.icon}>🔍</span>
                <input
                    type="text"
                    placeholder="Search Pooja, Pandit, or Temple..."
                    className={styles.input}
                />
                <button className={styles.filterBtn}>
                    ⚡
                </button>
            </div>
        </div>
    );
}
