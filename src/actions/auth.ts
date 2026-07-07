'use server';

import { db, collection, getDocs, query, where, addDoc, updateDoc, doc, setDoc } from '@/lib/firebase';
import { USERS_COL, User } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function loginUserAction(phoneNumber: string, acceptedTerms: boolean = false) {
    const usersRef = collection(db, USERS_COL);
    const q = query(usersRef, where('phoneNumber', '==', phoneNumber));
    const snapshot = await getDocs(q);

    let user: User;

    if (snapshot.empty) {
        if (!acceptedTerms) {
            return { success: false, requireTerms: true };
        }
        
        // Create new user
        const newUser: User = {
            id: phoneNumber,
            phoneNumber,
            joinedAt: new Date().toISOString(),
            termsAccepted: true,
            termsAcceptedAt: new Date().toISOString()
        };
        await setDoc(doc(db, USERS_COL, phoneNumber), newUser);
        user = newUser;
    } else {
        const userData = snapshot.docs[0].data();
        
        // If they haven't accepted terms in DB and haven't accepted them now
        if (!userData.termsAccepted && !acceptedTerms) {
            return { success: false, requireTerms: true };
        }

        // If they just accepted them now, update DB
        if (!userData.termsAccepted && acceptedTerms) {
            await updateDoc(doc(db, USERS_COL, snapshot.docs[0].id), {
                termsAccepted: true,
                termsAcceptedAt: new Date().toISOString()
            });
            userData.termsAccepted = true;
            userData.termsAcceptedAt = new Date().toISOString();
        }

        user = { id: snapshot.docs[0].id, ...userData } as User;
    }

        // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('divine_user', JSON.stringify({ phoneNumber }), {
        httpOnly: true,
        secure: false,
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
    });

    return { success: true, user, isNewUser: snapshot.empty };
}

export async function getUserProfileAction() {
    const cookieStore = await cookies();
    const userJson = cookieStore.get('divine_user')?.value;

    if (!userJson) {
        return { success: false, error: 'Not logged in' };
    }

    try {
        const { phoneNumber } = JSON.parse(userJson);
        const usersRef = collection(db, USERS_COL);
        const q = query(usersRef, where('phoneNumber', '==', phoneNumber));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            return { success: false, error: 'User not found' };
        }

        const user = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as User;
        return { success: true, user };
    } catch (e) {
        return { success: false, error: 'Invalid session' };
    }
}

interface UserProfileData {
    name: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    pincode: string;
    dob: string;
    isMarried: boolean;
    anniversaryDate?: string;
}

export async function setUserNameAction(phoneNumber: string, name: string) {
    const usersRef = collection(db, USERS_COL);
    const q = query(usersRef, where('phoneNumber', '==', phoneNumber));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
        return { success: false, error: 'User not found' };
    }

    const userDocRef = doc(db, USERS_COL, snapshot.docs[0].id);
    await updateDoc(userDocRef, { name });
    return { success: true };
}

export async function updateUserProfileAction(
    name: string,
    addressLine1: string,
    addressLine2: string,
    city: string,
    pincode: string,
    dob: string,
    isMarried: boolean,
    anniversaryDate?: string
) {
    const cookieStore = await cookies();
    const userJson = cookieStore.get('divine_user')?.value;

    if (!userJson) {
        return { success: false, error: 'Not logged in' };
    }

    try {
        const { phoneNumber } = JSON.parse(userJson);
        const usersRef = collection(db, USERS_COL);
        const q = query(usersRef, where('phoneNumber', '==', phoneNumber));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            return { success: false, error: 'User not found in database' };
        }

        const userDocRef = snapshot.docs[0].ref;
        await updateDoc(userDocRef, {
            name,
            addressLine1,
            addressLine2,
            city,
            pincode,
            dob,
            isMarried,
            anniversaryDate: anniversaryDate || null
        });

        revalidatePath('/account');
        return { success: true };
    } catch (e) {
        return { success: false, error: 'Failed to update profile' };
    }
}
