'use server';

import { db, collection, getDocs, getDoc, doc, setDoc, deleteDoc, query, where, addDoc, updateDoc } from '@/lib/firebase';
import { REVIEWS_COL, BOOKINGS_COL, PUJAS_COL, Review } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

async function requireAdmin() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    if (!session || session.value !== 'true') {
        throw new Error('Unauthorized: Admin access required');
    }
}

export async function submitReviewAction(data: Omit<Review, 'id' | 'status' | 'createdAt'> & { imageUrl?: string }) {
    // Check confirmed booking
    if (!data.userId || !data.pujaId) {
        throw new Error("Missing required data for review submission.");
    }
    const bookingsRef = collection(db, BOOKINGS_COL);
    const q = query(bookingsRef, where('userId', '==', data.userId), where('pujaId', '==', data.pujaId), where('status', '==', 'confirmed'));
    const bookingSnapshot = await getDocs(q);

    if (bookingSnapshot.empty && data.userId !== 'admin-manual') {
        throw new Error('You can only review pujas you have experienced (confirmed bookings).');
    }

    const newReview = {
        ...data,
        status: 'visible',
        createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, REVIEWS_COL), newReview);
    await updateDoc(docRef, { id: docRef.id });

    revalidatePath(`/booking/${data.pujaId}`);
    return { success: true };
}

export async function getPujaReviewsAction(pujaId: string) {
    if (!pujaId) return [];
    const reviewsRef = collection(db, REVIEWS_COL);
    const q = query(reviewsRef, where('pujaId', '==', pujaId), where('status', '==', 'visible'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs
        .map((d: any) => ({ id: d.id, ...d.data() } as Review))
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getAllVisibleReviewsAction() {
    const reviewsRef = collection(db, REVIEWS_COL);
    const q = query(reviewsRef, where('status', '==', 'visible'));
    const reviewSnapshot = await getDocs(q);
    
    const pujasRef = collection(db, PUJAS_COL);
    const pujaSnapshot = await getDocs(pujasRef);
    
    // Create a map for quick puja name lookup
    const pujaNames: Record<string, string> = {};
    pujaSnapshot.docs.forEach((d: any) => {
        pujaNames[d.id] = d.data().name || 'Unknown Puja';
    });

    const reviews = reviewSnapshot.docs.map((d: any) => {
        const data = d.data();
        return {
            id: d.id,
            ...data,
            pujaName: pujaNames[data.pujaId] || 'Unknown Puja'
        };
    }) as (Review & { pujaName: string })[];

    return reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function adminGetAllReviewsAction() {
    await requireAdmin();
    const reviewsRef = collection(db, REVIEWS_COL);
    const snapshot = await getDocs(reviewsRef);
    
    return snapshot.docs
        .map((d: any) => ({ id: d.id, ...d.data() } as Review))
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function adminUpdateReviewAction(id: string, updates: Partial<Review>) {
    await requireAdmin();
    if (!id) throw new Error("Missing review ID for update.");
    const docRef = doc(db, REVIEWS_COL, id);
    await updateDoc(docRef, updates);
    
    // We can just use the doc snapshot instead of another search query
    const reviewData = (await getDoc(docRef)).data();
    
    revalidatePath('/admin/reviews');
    if (reviewData) {
        revalidatePath(`/booking/${reviewData.pujaId}`);
    }
    
    return { success: true };
}

export async function adminDeleteReviewAction(id: string) {
    await requireAdmin();
    await deleteDoc(doc(db, REVIEWS_COL, id));
    revalidatePath('/admin/reviews');
    revalidatePath('/');
    return { success: true };
}

export async function adminAddReviewAction(data: {
    pujaId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
}) {
    await requireAdmin();
    const newReview = {
        pujaId: data.pujaId,
        userId: 'admin-manual',
        userName: data.userName,
        comment: data.comment,
        rating: data.rating,
        status: 'visible',
        createdAt: data.createdAt
    };

    const docRef = await addDoc(collection(db, REVIEWS_COL), newReview);
    await updateDoc(docRef, { id: docRef.id });

    revalidatePath('/admin/reviews');
    revalidatePath(`/booking/${data.pujaId}`);
    revalidatePath('/reviews');
    revalidatePath('/');

    return { success: true };
}
