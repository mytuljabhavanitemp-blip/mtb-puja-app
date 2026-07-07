export interface Booking {
    id: string;
    pujaId: string;
    pujaName: string;
    date: string; // ISO string
    slot: string;
    userId: string; // phoneNumber
    status: 'confirmed' | 'completed' | 'cancelled';
    price: number;
}

export const getBookings = (userId: string): Booking[] => {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem('divine_bookings');
    if (!stored) return [];
    try {
        const allBookings: Booking[] = JSON.parse(stored);
        return allBookings.filter(b => b.userId === userId);
    } catch {
        return [];
    }
};

export const addBooking = (booking: Omit<Booking, 'id' | 'status'>) => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('divine_bookings');
    const allBookings: Booking[] = stored ? JSON.parse(stored) : [];

    const newBooking: Booking = {
        ...booking,
        id: Math.random().toString(36).substr(2, 9),
        status: 'confirmed'
    };

    allBookings.push(newBooking);
    localStorage.setItem('divine_bookings', JSON.stringify(allBookings));
    return newBooking;
};
