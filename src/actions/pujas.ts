'use server';

import { db, collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, query, orderBy } from '@/lib/firebase';
import { PUJAS_COL, Puja } from '@/lib/db';
import { PUJAS as INITIAL_PUJAS } from '@/data/pujas';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

async function requireAdmin() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    if (!session || session.value !== 'true') {
        throw new Error('Unauthorized: Admin access required');
    }
}

export async function getAllPujasAction() {
    const pujasRef = collection(db, PUJAS_COL);
    const q = query(pujasRef, orderBy('sortOrder', 'asc'));
    const snapshot = await getDocs(q);
    
    let pujas: Puja[] = [];
    
    // Seed if empty
    if (snapshot.empty) {
        for (const initialPuja of INITIAL_PUJAS) {
            await setDoc(doc(db, PUJAS_COL, initialPuja.id), initialPuja);
            pujas.push(initialPuja as Puja); // Safe cast for seeding
        }
    } else {
        pujas = snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() } as Puja));
    }
    
    return pujas;
}

export async function getPujaByIdAction(id: string) {
    const pujaDoc = await getDoc(doc(db, PUJAS_COL, id));
    
    if (!pujaDoc.exists()) {
        // Fallback: trigger a fetch all which will seed if nothing exists
        const allPujas = await getAllPujasAction();
        return allPujas.find(p => p.id === id) || null;
    }
    
    return { id: pujaDoc.id, ...pujaDoc.data() } as Puja;
}

export async function upsertPujaAction(data: Omit<Puja, 'id'> & { id?: string }) {
    await requireAdmin();
    const id = data.id || Math.random().toString(36).substr(2, 9);
    
    // Default sortOrder to end if not provided
    if (data.sortOrder === undefined) {
        const currentPujas = await getAllPujasAction();
        data.sortOrder = currentPujas.length;
    }
    
    await setDoc(doc(db, PUJAS_COL, id), { ...data, id }, { merge: true });
    
    revalidatePath('/');
    revalidatePath('/admin/pujas');
    return { success: true };
}

export async function deletePujaAction(id: string) {
    await requireAdmin();
    await deleteDoc(doc(db, PUJAS_COL, id));
    revalidatePath('/');
    revalidatePath('/admin/pujas');
    return { success: true };
}

export async function reorderPujasAction(pujas: Puja[]) {
    await requireAdmin();
    for (let i = 0; i < pujas.length; i++) {
        const puja = pujas[i];
        await updateDoc(doc(db, PUJAS_COL, puja.id), { sortOrder: i });
    }
    revalidatePath('/');
    revalidatePath('/admin/pujas');
    return { success: true };
}
