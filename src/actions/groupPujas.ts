'use server';

import { 
    db,
    collection, 
    getDocs, 
    getDoc, 
    doc, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    orderBy 
} from '@/lib/firebase';
import { GROUP_PUJAS_COL, BOOKINGS_COL, GroupPujaEvent, Package, Booking, RemoteDetails } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

async function requireAdmin() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    if (!session || session.value !== 'true') {
        throw new Error('Unauthorized: Admin access required');
    }
}

export async function joinGroupPujaAction(
    event: GroupPujaEvent,
    selectedPackage: Package,
    userId: string,
    remoteDetails: RemoteDetails,
    isPaid: boolean = false
) {
    try {
        const bookingData: Omit<Booking, 'id'> = {
            pujaId: 'group_' + event.id,
            pujaName: event.title,
            date: event.scheduledTime,
            slot: 'Scheduled Time',
            userId: userId,
            status: 'confirmed',
            price: selectedPackage.price,
            packagePrice: selectedPackage.price,
            bookedAt: new Date().toISOString(),
            bookingMode: 'Remote',
            isGroupPuja: true,
            groupPujaId: event.id,
            isPaid: isPaid,
            remoteDetails: remoteDetails
        };

        const docRef = await addDoc(collection(db, BOOKINGS_COL), bookingData);
        await updateDoc(docRef, { id: docRef.id });
        
        revalidatePath('/dashboard');
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error joining group puja:', error);
        return { success: false };
    }
}

export async function getAllGroupPujasAction() {
    try {
        const q = query(collection(db, GROUP_PUJAS_COL), orderBy('scheduledTime', 'asc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data()
        })) as GroupPujaEvent[];
    } catch (error) {
        console.error('Error fetching group pujas:', error);
        return [];
    }
}

export async function getUpcomingGroupPujasAction() {
    try {
        const now = new Date().toISOString();
        // Fetch all upcoming group pujas and filter/sort in memory to avoid index requirements
        const q = query(
            collection(db, GROUP_PUJAS_COL), 
            where('status', '==', 'Upcoming')
        );
        const querySnapshot = await getDocs(q);
        const events = querySnapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data()
        })) as GroupPujaEvent[];

        // Filter and Sort in JS
        return events
            .filter(ev => ev.scheduledTime > now)
            .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
    } catch (error) {
        console.error('Error fetching upcoming group pujas:', error);
        return [];
    }
}

export async function getGroupPujaByIdAction(id: string) {
    try {
        const docRef = doc(db, GROUP_PUJAS_COL, id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as GroupPujaEvent;
        }
        return null;
    } catch (error) {
        console.error('Error fetching group puja by id:', error);
        return null;
    }
}

export async function addGroupPujaAction(event: Omit<GroupPujaEvent, 'id'>) {
    await requireAdmin();
    try {
        const docRef = await addDoc(collection(db, GROUP_PUJAS_COL), event);
        return { id: docRef.id, ...event } as GroupPujaEvent;
    } catch (error) {
        console.error('Error adding group puja:', error);
        return null;
    }
}

export async function updateGroupPujaAction(id: string, updates: Partial<GroupPujaEvent>) {
    await requireAdmin();
    try {
        const docRef = doc(db, GROUP_PUJAS_COL, id);
        await updateDoc(docRef, updates);
        return true;
    } catch (error) {
        console.error('Error updating group puja:', error);
        return false;
    }
}

export async function deleteGroupPujaAction(id: string) {
    await requireAdmin();
    try {
        const docRef = doc(db, GROUP_PUJAS_COL, id);
        await deleteDoc(docRef);
        return true;
    } catch (error) {
        console.error('Error deleting group puja:', error);
        return false;
    }
}

export async function getGroupPujaBookingsAction(groupPujaId: string) {
    try {
        const q = query(
            collection(db, BOOKINGS_COL),
            where('groupPujaId', '==', groupPujaId)
        );
        const querySnapshot = await getDocs(q);
        const bookings = querySnapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data()
        })) as Booking[];

        // Sort by bookedAt desc in memory to avoid index requirements
        return bookings.sort((a, b) => 
            new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime()
        );
    } catch (error) {
        console.error('Error fetching group puja bookings:', error);
        return [];
    }
}
