'use client';

import React from 'react';
import styles from './NoticeMarquee.module.css';

interface NoticeMarqueeProps {
    text: string;
    text2: string;
    show: boolean;
}

export const NoticeMarquee: React.FC<NoticeMarqueeProps> = ({ text, text2, show }) => {
    if (!show) return null;

    const combinedText = `✦ ${text} ${text2 ? ` ✦ ${text2}` : ''} ✦`.repeat(10);

    return (
        <div className={styles.marqueeContainer}>
            <div className={styles.marqueeContent}>
                <span className={styles.noticeItem}>
                    {combinedText}
                </span>
            </div>
        </div>
    );
};
