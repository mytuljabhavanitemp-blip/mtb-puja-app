import { BOOKING_SLOTS, getReportingTime } from '@/utils/slots';
import styles from './TimeSlots.module.css';

interface TimeSlotsProps {
    onSelectSlot: (slot: string) => void;
    selectedSlot?: string;
    slots?: string[];
    unavailableSlots?: string[];
}

const DEFAULT_SLOTS = BOOKING_SLOTS;

export function TimeSlots({ onSelectSlot, selectedSlot, slots = DEFAULT_SLOTS, unavailableSlots = [] }: TimeSlotsProps) {
    return (
        <div className={styles.container}>
            <h3 className={styles.title}>Available Slots</h3>
            <div className={styles.grid}>
                {slots.map(slot => {
                    const isUnavailable = unavailableSlots.includes(slot);
                    return (
                        <button
                            key={slot}
                            className={`
                            ${styles.slot} 
                            ${selectedSlot === slot ? styles.selected : ''}
                            ${isUnavailable ? styles.disabled : ''}
                        `}
                            onClick={() => !isUnavailable && onSelectSlot(slot)}
                            disabled={isUnavailable}
                        >
                            <div className={styles.slotLabel}>{slot}</div>
                            <div className={styles.reportingTime}>Reporting Time: {getReportingTime(slot)}</div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
