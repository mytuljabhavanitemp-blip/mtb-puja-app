'use client';

import { useEffect, useState } from 'react';
import { Review } from '@/lib/db';
import { adminGetAllReviewsAction, adminUpdateReviewAction, adminDeleteReviewAction, adminAddReviewAction } from '@/actions/reviews';
import { adminGetPujasAction } from '@/actions/admin';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function AdminReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [pujas, setPujas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newReview, setNewReview] = useState({
        pujaId: '',
        userName: '',
        rating: 5,
        comment: '',
        createdAt: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [reviewsData, pujasData] = await Promise.all([
            adminGetAllReviewsAction(),
            adminGetPujasAction()
        ]);
        setReviews(reviewsData);
        setPujas(pujasData);
        setLoading(false);
    };

    const handleToggleVisibility = async (review: Review) => {
        const newStatus = review.status === 'visible' ? 'hidden' : 'visible';
        await adminUpdateReviewAction(review.id, { status: newStatus });
        loadData();
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this review?')) {
            await adminDeleteReviewAction(id);
            loadData();
        }
    };

    const handleAddReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newReview.pujaId || !newReview.userName || !newReview.comment) {
            alert('Please fill all fields');
            return;
        }

        setLoading(true);
        const res = await adminAddReviewAction({
            ...newReview,
            createdAt: new Date(newReview.createdAt).toISOString()
        });

        if (res.success) {
            setShowAddModal(false);
            setNewReview({
                pujaId: '',
                userName: '',
                rating: 5,
                comment: '',
                createdAt: new Date().toISOString().split('T')[0]
            });
            loadData();
        } else {
            alert('Failed to add review');
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.titleSection}>
                <h1 className={styles.title}>Manage Reviews</h1>
                <Button onClick={() => setShowAddModal(true)}>Add Custom Review</Button>
            </div>

            <div className={styles.tableContainer}>
                {loading && reviews.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Loading reviews...</div>
                ) : reviews.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>No reviews found.</div>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Puja / User</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reviews.map(review => (
                                <tr key={review.id}>
                                    <td>
                                        <div className={styles.pujaName}>
                                            {pujas.find(p => p.id === review.pujaId)?.name || review.pujaId}
                                        </div>
                                        <div className={styles.userName}>{review.userName}</div>
                                    </td>
                                    <td>
                                        <StarRating rating={review.rating} />
                                    </td>
                                    <td>
                                        <div className={styles.comment}>{review.comment}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                                            {new Date(review.createdAt).toLocaleDateString('en-IN')}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`${styles.status} ${styles[review.status]}`}>
                                            {review.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.actions}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleToggleVisibility(review)}
                                            >
                                                {review.status === 'visible' ? 'Hide' : 'Show'}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(review.id)}
                                                style={{ color: 'red' }}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Add Review Modal */}
            {showAddModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <h2 className={styles.modalTitle}>Add Custom Review</h2>
                        <form onSubmit={handleAddReview}>
                            <div className={styles.formGroup}>
                                <label>Select Puja</label>
                                <select
                                    className={styles.select}
                                    value={newReview.pujaId}
                                    onChange={(e) => setNewReview({ ...newReview, pujaId: e.target.value })}
                                    required
                                >
                                    <option value="">Select a Puja</option>
                                    {pujas.map(puja => (
                                        <option key={puja.id} value={puja.id}>{puja.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Devotee Name</label>
                                <input
                                    className={styles.input}
                                    type="text"
                                    value={newReview.userName}
                                    onChange={(e) => setNewReview({ ...newReview, userName: e.target.value })}
                                    placeholder="e.g. Rajesh Kumar"
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Rating</label>
                                <select
                                    className={styles.select}
                                    value={newReview.rating}
                                    onChange={(e) => setNewReview({ ...newReview, rating: parseInt(e.target.value) })}
                                >
                                    {[5, 4, 3, 2, 1].map(num => (
                                        <option key={num} value={num}>{num} Stars</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Review Date</label>
                                <input
                                    className={styles.input}
                                    type="date"
                                    value={newReview.createdAt}
                                    onChange={(e) => setNewReview({ ...newReview, createdAt: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Comment</label>
                                <textarea
                                    className={styles.textarea}
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                    placeholder="Write the review comment here..."
                                    required
                                />
                            </div>
                            <div className={styles.modalActions}>
                                <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
                                <Button type="submit" disabled={loading}>Add Review</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StarRating({ rating }: { rating: number }) {
    return (
        <div className={styles.stars}>
            {[1, 2, 3, 4, 5].map(star => (
                <span key={star} style={{ color: star <= rating ? '#f5a524' : '#e2e8f0' }}>★</span>
            ))}
        </div>
    );
}
