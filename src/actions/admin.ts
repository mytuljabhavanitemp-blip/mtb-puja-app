'use server';

import { db, collection, getDocs, doc, getDoc, setDoc, deleteDoc, query, where, orderBy, addDoc } from '@/lib/firebase';
import { USERS_COL, BOOKINGS_COL, BLOCKED_SLOTS_COL, PUJAS_COL, User, Booking } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

const ADMIN_PIN = '108';

async function requireAdmin() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    if (!session || session.value !== 'true') {
        throw new Error('Unauthorized: Admin access required');
    }
}

export async function verifyAdminPinAction(pin: string) {
    if (pin === ADMIN_PIN) {
        const cookieStore = await cookies();
        cookieStore.set('admin_session', 'true', { httpOnly: true, secure: false, maxAge: 60 * 60 * 24 * 7, path: '/' });
        return { success: true };
    }
    return { success: false, error: 'Invalid PIN' };
}

export async function checkAdminSessionAction() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    return session?.value === 'true';
}

export async function logoutAdminAction() {
    const cookieStore = await cookies();
    cookieStore.delete('admin_session');
    return { success: true };
}

export async function getAdminStatsAction() {
    await requireAdmin();
    const bookingsRef = collection(db, BOOKINGS_COL);
    const usersRef = collection(db, USERS_COL);
    
    // Instead of count(), we fetch all for simplicity right now.
    const blkSnap = await getDocs(bookingsRef);
    const bookings = blkSnap.docs.map((d: any) => d.data() as Booking);
    
    const usrSnap = await getDocs(usersRef);
    const usersCount = usrSnap.size;

    const confirmedBookings = bookings.filter((b: any) => b.status === 'confirmed');

    return {
        totalBookings: bookings.length,
        confirmedBookings: confirmedBookings.length,
        totalRevenue: confirmedBookings.reduce((sum: number, b: any) => sum + Number(b.price || 0), 0),
        totalUsers: usersCount
    };
}

export async function getAdminBookingsAction() {
    await requireAdmin();
    const bookingsRef = collection(db, BOOKINGS_COL);
    const snapshot = await getDocs(bookingsRef);
    
    return snapshot.docs
        .map((d: any) => ({ id: d.id, ...d.data() } as Booking))
        .sort((a: any, b: any) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
}

export async function getAdminUserByIdAction(userId: string) {
    await requireAdmin();
    const userDocRef = doc(db, USERS_COL, userId);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() } as User;
    }

    // Try finding by phone number just in case
    if (!userId) return null;
    const q = query(collection(db, USERS_COL), where('phoneNumber', '==', userId));
    const qs = await getDocs(q);
    if (!qs.empty) {
        return { id: qs.docs[0].id, ...qs.docs[0].data() } as User;
    }

    return null;
}

export async function toggleSlotBlockAction(date: string, slot: string) {
    await requireAdmin();
    if (!date || !slot) throw new Error("Missing date or slot to toggle block.");
    const blockedSlotsRef = collection(db, BLOCKED_SLOTS_COL);
    const q = query(blockedSlotsRef, where('date', '==', date), where('slot', '==', slot));
    const snapshot = await getDocs(q);

    let isBlocked = false;

    if (!snapshot.empty) {
        // Unblock
        const docId = snapshot.docs[0].id;
        await deleteDoc(doc(db, BLOCKED_SLOTS_COL, docId));
        isBlocked = false;
    } else {
        // Block
        await addDoc(blockedSlotsRef, { date, slot });
        isBlocked = true;
    }

    revalidatePath('/admin/calendar');
    revalidatePath('/booking/[id]');
    return { success: true, isBlocked };
}

export async function getBlockedSlotsAction(date: string) {
    await requireAdmin();
    if (!date) return [];
    const blockedSlotsRef = collection(db, BLOCKED_SLOTS_COL);
    const q = query(blockedSlotsRef, where('date', '==', date));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((d: any) => d.data().slot);
}

export async function getAllBookingsAction() {
    return getAdminBookingsAction();
}

export async function getAllUsersAction() {
    await requireAdmin();
    const usersRef = collection(db, USERS_COL);
    const snapshot = await getDocs(usersRef);
    
    return snapshot.docs
        .map((d: any) => ({ id: d.id, ...d.data() } as User))
        .sort((a: any, b: any) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
}

export async function adminGetPujasAction() {
    await requireAdmin();
    const pujasRef = collection(db, PUJAS_COL);
    const snapshot = await getDocs(pujasRef);
    return snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() }));
}
