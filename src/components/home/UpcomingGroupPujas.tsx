'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { getUpcomingGroupPujasAction } from '@/actions/groupPujas';
import { GroupPujaEvent } from '@/lib/db';
import styles from './UpcomingGroupPujas.module.css';

function CountdownTimer({ targetDate }: { targetDate: string }) {
    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    } | null>(null);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(targetDate) - +new Date();
            
            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                });
            } else {
                setTimeLeft(null);
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [targetDate]);

    if (!timeLeft) return <div className={styles.timeLabel}>Service Closed</div>;

    return (
        <div className={styles.countdown}>
            <div className={styles.timeBox}>
                <span className={styles.timeValue}>{timeLeft.days}</span>
                <span className={styles.timeLabel}>Days</span>
            </div>
            <div className={styles.timeBox}>
                <span className={styles.timeValue}>{timeLeft.hours}</span>
                <span className={styles.timeLabel}>Hrs</span>
            </div>
            <div className={styles.timeBox}>
                <span className={styles.timeValue}>{timeLeft.minutes}</span>
                <span className={styles.timeLabel}>Mins</span>
            </div>
            <div className={styles.timeBox}>
                <span className={styles.timeValue}>{timeLeft.seconds}</span>
                <span className={styles.timeLabel}>Secs</span>
            </div>
        </div>
    );
}

export function UpcomingGroupPujas() {
    const [events, setEvents] = useState<GroupPujaEvent[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getUpcomingGroupPujasAction().then(data => {
            setEvents(data);
            setLoading(false);
        });
    }, []);

    if (loading || events.length === 0) return null;

    return (
        <section className={styles.section}>
            <h2 className={styles.title}>Upcoming Remote Group Pujas</h2>
            
            <div className={styles.grid}>
                {events.map(event => (
                    <div key={event.id} className={styles.card}>
                        <img src={event.imageUrl} alt={event.title} className={styles.image} />
                        <div className={styles.content}>
                            <h3 className={styles.eventTitle}>{event.title}</h3>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {event.description}
                            </p>
                        </div>
                        <div className={styles.footer}>
                            <div className={styles.priceRange}>
                                Starting at <span className={styles.price}>₹{event.packages && event.packages.length > 0 ? Math.min(...event.packages.map(p => p.price)) : 0}</span>
                            </div>
                            <Link href={`/group-puja/${event.id}`}>
                                <Button>Participate &rarr;</Button>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
