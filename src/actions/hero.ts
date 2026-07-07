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
    orderBy 
} from '@/lib/firebase';
import { HERO_SLIDES_COL, HeroSlide } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

async function requireAdmin() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    if (!session || session.value !== 'true') {
        throw new Error('Unauthorized: Admin access required');
    }
}

export async function getHeroSlidesAction() {
    try {
        const q = query(collection(db, HERO_SLIDES_COL), orderBy('order', 'asc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data()
        })) as HeroSlide[];
    } catch (error) {
        console.error('Error fetching hero slides:', error);
        return [];
    }
}

export async function addHeroSlideAction(slide: Omit<HeroSlide, 'id'>) {
    await requireAdmin();
    try {
        const docRef = await addDoc(collection(db, HERO_SLIDES_COL), slide);
        revalidatePath('/');
        return { id: docRef.id, ...slide } as HeroSlide;
    } catch (error) {
        console.error('Error adding hero slide:', error);
        return null;
    }
}

export async function updateHeroSlideAction(id: string, updates: Partial<HeroSlide>) {
    await requireAdmin();
    try {
        const docRef = doc(db, HERO_SLIDES_COL, id);
        await updateDoc(docRef, updates);
        revalidatePath('/');
        return true;
    } catch (error) {
        console.error('Error updating hero slide:', error);
        return false;
    }
}

export async function deleteHeroSlideAction(id: string) {
    await requireAdmin();
    try {
        const docRef = doc(db, HERO_SLIDES_COL, id);
        await deleteDoc(docRef);
        revalidatePath('/');
        return true;
    } catch (error) {
        console.error('Error deleting hero slide:', error);
        return false;
    }
}
