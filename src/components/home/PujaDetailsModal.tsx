'use client';

import { Puja } from '@/lib/db';
import styles from './PujaDetailsModal.module.css';
import { Button } from '@/components/ui/Button';
import { DarkAccordion, MonitorMobileIcon, ShieldSecurityIcon, InfoIcon } from '@/components/ui/DarkAccordion';
import Link from 'next/link';

interface PujaDetailsModalProps {
    puja: Puja | null;
    isOpen: boolean;
    onClose: () => void;
    hideBookButton?: boolean;
}

export function PujaDetailsModal({ puja, isOpen, onClose, hideBookButton = false }: PujaDetailsModalProps) {
    if (!isOpen || !puja) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.imageHeader}>
                    {puja.imageId ? (
                        <img src={puja.imageId} alt={puja.name} className={styles.image} />
                    ) : (
                        <div className={styles.placeholder}></div>
                    )}
                    <button className={styles.closeBtn} onClick={onClose}>×</button>
                </div>

                <div className={styles.body}>
                    <div className={styles.headerRow}>
                        <h2 className={styles.title}>{puja.name}</h2>
                        <div className={styles.price}>₹{puja.price.toLocaleString()}</div>
                    </div>

                    <p className={styles.description}>{puja.description}</p>

                    {/* Dark Accordion Section */}
                    {puja.details && puja.details.length > 0 ? (
                        <div className={styles.accordionContainer}>
                            <DarkAccordion items={puja.details.map((detail, index) => ({
                                title: detail.title,
                                children: detail.description
                            }))} />
                        </div>
                    ) : (
                        <div style={{ color: '#64748b', textAlign: 'center', padding: '1rem', fontStyle: 'italic' }}>
                            No additional details available.
                        </div>
                    )}

                    {!hideBookButton && (
                        <div className={styles.footer}>
                            <Link href={`/booking/${puja.id}`} style={{ width: '100%' }}>
                                <Button fullWidth onClick={onClose}>Book Puja Now</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
