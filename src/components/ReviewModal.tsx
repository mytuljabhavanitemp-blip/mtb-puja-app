'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import styles from './ReviewModal.module.css';

interface ReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (rating: number, comment: string, imageBase64: string | null) => Promise<void>;
    pujaName: string;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, onSubmit, pujaName }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [imageStr, setImageStr] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check size (max 5MB before compression)
        if (file.size > 5 * 1024 * 1024) {
            setError('Image must be less than 5MB');
            return;
        }

        setError('');
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                // Compress image to reasonable size
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                setImageStr(dataUrl);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveImage = () => {
        setImageStr(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async () => {
        if (comment.trim().length < 5) {
            setError('Please write a review with at least 5 characters');
            return;
        }

        setIsSubmitting(true);
        setError('');
        try {
            await onSubmit(rating, comment, imageStr);
            setRating(5);
            setComment('');
            setImageStr(null);
        } catch (err: any) {
            setError(err.message || 'Failed to submit review');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Share Your Experience</h2>
                    <button className={styles.closeBtn} onClick={onClose}>×</button>
                </div>
                
                <div className={styles.body}>
                    <div>
                        <span className={styles.pujaLabel}>Reviewing Puja/Seva:</span>
                        <h3 className={styles.pujaName}>{pujaName}</h3>
                    </div>

                    <div className={styles.section}>
                        <label className={styles.label}>Your Rating</label>
                        <div className={styles.ratingSelect}>
                            {[1, 2, 3, 4, 5].map(s => (
                                <button
                                    key={s}
                                    type="button"
                                    className={`${styles.star} ${rating >= s ? styles.starActive : styles.starInactive}`}
                                    onClick={() => setRating(s)}
                                >★</button>
                            ))}
                        </div>
                    </div>

                    <div className={styles.section}>
                        <label className={styles.label}>Write a Review</label>
                        <textarea
                            className={styles.textarea}
                            placeholder="Tell us about your experience..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </div>

                    <div className={styles.section}>
                        <label className={styles.label}>Add a Photo (Optional)</label>
                        <div className={styles.imageUpload}>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className={styles.imageInput}
                                id="review-image-upload"
                                ref={fileInputRef}
                            />
                            {!imageStr ? (
                                <label htmlFor="review-image-upload" className={styles.uploadLabel}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                                    Select Image
                                </label>
                            ) : (
                                <div className={styles.imagePreview}>
                                    <img src={imageStr} alt="Preview" />
                                    <button className={styles.removeImage} onClick={handleRemoveImage}>×</button>
                                </div>
                            )}
                        </div>
                    </div>

                    {error && <div style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error}</div>}
                </div>

                <div className={styles.footer}>
                    <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? 'Submitting...' : 'Submit Review'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
