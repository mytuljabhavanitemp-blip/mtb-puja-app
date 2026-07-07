'use client';

import { useState, useEffect } from 'react';
import { Calendar } from '@/components/booking/Calendar';
import { getBlockedSlotsAction, toggleSlotBlockAction } from '@/actions/admin';
import { getAvailableSlotsAction } from '@/actions/bookings';
import { Button } from '@/components/ui/Button';
import { BOOKING_SLOTS } from '@/utils/slots';
import styles from './page.module.css';

const ALL_SLOTS = BOOKING_SLOTS;

export default function AdminCalendarPage() {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [blockedSlots, setBlockedSlots] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        setSelectedDate(new Date());
    }, []);

    useEffect(() => {
        if (selectedDate && mounted) {
            setLoading(true);
            getBlockedSlotsAction(selectedDate.toISOString())
                .then(setBlockedSlots)
                .finally(() => setLoading(false));
        }
    }, [selectedDate, mounted]);

    const handleToggleSlot = async (slot: string) => {
        if (!selectedDate) return;

        // Optimistic update
        const isBlocked = blockedSlots.includes(slot);
        setBlockedSlots(prev => isBlocked ? prev.filter(s => s !== slot) : [...prev, slot]);

        await toggleSlotBlockAction(selectedDate.toISOString(), slot);
    };

    if (!mounted) {
        return <div className={styles.container}><div className={styles.loading}>Loading Calendar...</div></div>;
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Manage Slots</h1>
            <p className={styles.subtitle}>Select a date to block/unblock time slots.</p>

            <div className={styles.content}>
                <div className={styles.calendarSection}>
                    <Calendar onSelectDate={setSelectedDate} selectedDate={selectedDate} />
                </div>

                <div className={styles.slotsSection}>
                    {selectedDate ? (
                        <>
                            <h2 className={styles.dateTitle}>
                                {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </h2>
                            <div className={styles.grid}>
                                {ALL_SLOTS.map(slot => {
                                    const isBlocked = blockedSlots.includes(slot);
                                    return (
                                        <button
                                            key={slot}
                                            className={`${styles.slot} ${isBlocked ? styles.blocked : styles.available}`}
                                            onClick={() => handleToggleSlot(slot)}
                                            disabled={loading}
                                        >
                                            <div className={styles.slotTime}>{slot}</div>
                                            <div className={styles.slotStatus}>
                                                {isBlocked ? 'Blocked' : 'Available'}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            <p className={styles.hint}>Click a slot to toggle its availability.</p>
                        </>
                    ) : (
                        <div className={styles.placeholder}>Select a date to manage slots</div>
                    )}
                </div>
            </div>
        </div>
    );
}
