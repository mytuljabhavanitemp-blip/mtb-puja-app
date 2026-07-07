'use client';

import { Skeleton } from 'boneyard-js/react';
import { Puja } from '@/lib/db';
import styles from './PujaList.module.css';
import Link from 'next/link';

export function PujaList({ pujas }: { pujas: Puja[] }) {
    return (
        <Skeleton name="puja-list" loading={false}>
            <section id="pujas" className={styles.section}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Featured Poojas</h2>
                </div>
                <div className={styles.grid}>
                    {pujas.map((puja) => {
                        return (
                            <div key={puja.id} className={styles.card}>
                                <div className={styles.imageWrapper}>
                                    {puja.imageId && puja.imageId.startsWith('/') ? (
                                        <img src={puja.imageId} alt={puja.name} className={styles.image} />
                                    ) : (
                                        <div className={styles.placeholderImage}></div>
                                    )}
                                </div>

                                <div className={styles.content}>
                                    <div className={styles.topRow}>
                                        <h3 className={styles.pujaName}>{puja.name}</h3>
                                        <span className={styles.rating}>★ {puja.rating?.toFixed(1) || '5.0'}</span>
                                    </div>

                                    <p className={styles.description}>
                                        {puja.description.slice(0, 60)}...
                                    </p>



                                    <div className={styles.bottomRow}>
                                        <div className={styles.price}>₹{puja.price.toLocaleString()}</div>
                                        <Link href={`/booking/${puja.id}`}>
                                            <button className={styles.bookBtn}>Book</button>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </Skeleton>
    );
}
