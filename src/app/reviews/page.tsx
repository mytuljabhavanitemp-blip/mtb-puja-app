'use client';

import { Skeleton } from 'boneyard-js/react';
import { useEffect, useState } from 'react';
import { Review } from '@/lib/db';
import { getAllVisibleReviewsAction } from '@/actions/reviews';
import styles from './page.module.css';

interface ReviewWithPuja extends Review {
    pujaName: string;
}

export default function ReviewsPage() {
    const [reviews, setReviews] = useState<ReviewWithPuja[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAllVisibleReviewsAction().then(data => {
            setReviews(data as ReviewWithPuja[]);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <Skeleton name="reviews-page" loading={true}>
                <div style={{ minHeight: '80vh' }} />
            </Skeleton>
        );
    }

    return (
        <Skeleton name="reviews-page" loading={false}>
            <div className={styles.container}>
                <header className={styles.header}>
                    <h1 className={styles.title}>User Experiences</h1>
                    <p className={styles.subtitle}>Verified feedback from our devotees worldwide</p>
                </header>

                {reviews.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>No experiences shared yet. Be the first after your next puja!</p>
                    </div>
                ) : (
                    <div className={styles.grid}>
                        {reviews.map(review => (
                            <div key={review.id} className={styles.reviewCard}>
                                <div className={styles.reviewHeader}>
                                    <div className={styles.reviewerInfo}>
                                        <span className={styles.reviewerName}>{review.userName}</span>
                                        <span className={styles.reviewDate}>
                                            {new Date(review.createdAt).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                    <div className={styles.stars}>
                                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                    </div>
                                </div>

                                <div className={styles.pujaTag}>
                                    🏮 {review.pujaName}
                                </div>

                                <p className={styles.comment}>{review.comment}</p>

                                {review.imageUrl && (
                                    <div className={styles.reviewImageContainer}>
                                        <img src={review.imageUrl} alt="Review" className={styles.reviewImage} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Skeleton>
    );
}
