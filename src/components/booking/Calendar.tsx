'use client';

import { useState } from 'react';
import styles from './Calendar.module.css';
import { Button } from '../ui/Button';

interface CalendarProps {
    onSelectDate: (date: Date) => void;
    selectedDate?: Date;
}

export function Calendar({ onSelectDate, selectedDate }: CalendarProps) {
    const [currentDate, setCurrentDate] = useState(new Date());

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    };

    const isUnavailableDate = (day: number) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        // Disable today and all previous days
        return checkDate <= today;
    };

    const renderDays = () => {
        const days = [];
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} />);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
            const isDisabled = isUnavailableDate(i);
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isToday = isSameDay(date, new Date());

            days.push(
                <div
                    key={i}
                    className={`${styles.day} ${isSelected ? styles.selected : ''} ${isDisabled ? styles.disabled : ''} ${isToday ? styles.today : ''}`}
                    onClick={() => !isDisabled && onSelectDate(date)}
                >
                    {i}
                </div>
            );
        }
        return days;
    };

    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    return (
        <div className={styles.calendar}>
            <div className={styles.header}>
                <Button variant="ghost" onClick={handlePrevMonth} style={{ padding: '0.5rem' }}>&lt;</Button>
                <div className={styles.monthTitle}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</div>
                <Button variant="ghost" onClick={handleNextMonth} style={{ padding: '0.5rem' }}>&gt;</Button>
            </div>
            <div className={styles.grid}>
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                    <div key={d} className={styles.dayLabel}>{d}</div>
                ))}
                {renderDays()}
            </div>
        </div>
    );
}
