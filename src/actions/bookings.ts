'use server';

import { db, collection, getDocs, doc, getDoc, setDoc, updateDoc, query, where, orderBy, addDoc } from '@/lib/firebase';
import { BOOKINGS_COL, BLOCKED_SLOTS_COL, Booking, Devotee, RemoteDetails } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function createBookingAction(
    bookingData: Omit<Booking, 'id' | 'status' | 'bookedAt' | 'devotees' | 'bookingMode' | 'remoteDetails' | 'isPaid'>, 
    devotees?: Devotee[],
    bookingMode?: 'Physical' | 'Remote',
    remoteDetails?: RemoteDetails,
    isPaid?: boolean,
    dakshina?: number
) {
    // Prevent same-day or past-day bookings
    const today = new Date();
    const bookingDate = new Date(bookingData.date);
    const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const bookingStr = `${bookingDate.getFullYear()}-${bookingDate.getMonth()}-${bookingDate.getDate()}`;
    if (bookingStr <= todayStr) {
        throw new Error("Bookings must be made at least 24 hours in advance. Please select tomorrow or a later date.");
    }

    // Check if slot is blocked explicitly
    if (!bookingData.date || !bookingData.slot) {
        throw new Error("Missing date or slot for checking availability.");
    }
    const blockedSlotsRef = collection(db, BLOCKED_SLOTS_COL);
    const blockedQ = query(blockedSlotsRef, where('date', '==', bookingData.date), where('slot', '==', bookingData.slot));
    const blockedSnapshot = await getDocs(blockedQ);

    if (!blockedSnapshot.empty) {
        throw new Error("This slot is unavailable.");
    }

    const newBooking = {
        ...bookingData,
        status: 'pending',
        bookedAt: new Date().toISOString(),
        devotees: devotees || [],
        bookingMode: bookingMode || 'Physical',
        isPaid: isPaid ?? false,
        dakshina: dakshina || 0,
        ...(remoteDetails && { remoteDetails })
    };

    const docRef = await addDoc(collection(db, BOOKINGS_COL), newBooking);
    
    // Add the ID back into the document for consistency
    await updateDoc(docRef, { id: docRef.id });
    
    const finalBooking = { id: docRef.id, ...newBooking } as Booking;

    revalidatePath('/dashboard');
    revalidatePath('/admin/dashboard');

    return { success: true, booking: finalBooking };
}

export async function getBookingByIdAction(id: string) {
    const bookingDoc = await getDoc(doc(db, BOOKINGS_COL, id));
    if (!bookingDoc.exists()) return null;
    return { id: bookingDoc.id, ...bookingDoc.data() } as Booking;
}

export async function updateBookingStatusAction(id: string, status: Booking['status'], refundReason?: string) {
    const bookingRef = doc(db, BOOKINGS_COL, id);
    const bookingDoc = await getDoc(bookingRef);
    if (!bookingDoc.exists()) throw new Error('Booking not found');

    const updateData: any = { status };
    if (status === 'refunded' && refundReason) {
        updateData.refundReason = refundReason;
    }

    await updateDoc(bookingRef, updateData);
    
    revalidatePath('/admin/bookings');
    revalidatePath('/dashboard');
    return { success: true };
}

export async function getUserBookingsAction(phoneNumber: string) {
    if (!phoneNumber) return [];
    const bookingsRef = collection(db, BOOKINGS_COL);
    const q = query(bookingsRef, where('userId', '==', phoneNumber));
    const snapshot = await getDocs(q);
    
    const bookings = snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() } as Booking));
    
    // Sort reverse chronologically by date/bookedAt (simplest is descending sort in JS for now to match behavior)
    return bookings.sort((a: any, b: any) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
}

export async function getAvailableSlotsAction(date: string) {
    if (!date) return [];
    // Fetch specifically blocked slots by Admin
    const blockedSlotsRef = collection(db, BLOCKED_SLOTS_COL);
    const qBlocked = query(blockedSlotsRef, where('date', '==', date));
    const blockedSnapshot = await getDocs(qBlocked);
    
    // Return only the slots explicitly blocked by admin
    return blockedSnapshot.docs.map((d: any) => d.data().slot);
}
export async function checkSlotAvailabilityAction(date: string, slot: string) {
    if (!date || !slot) return false;
    
    // Check if slot is blocked explicitly by Admin
    const blockedSlotsRef = collection(db, BLOCKED_SLOTS_COL);
    const blockedQ = query(blockedSlotsRef, where('date', '==', date), where('slot', '==', slot));
    const blockedSnapshot = await getDocs(blockedQ);

    return blockedSnapshot.empty;
}
