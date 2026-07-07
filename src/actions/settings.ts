'use server';

import { db, doc, getDoc, setDoc } from '@/lib/firebase';
import { SETTINGS_COL, PaymentConfig, SiteConfig } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

const PAYMENT_DOC_ID = 'paymentConfig';
const GENERAL_DOC_ID = 'generalConfig';

async function requireAdmin() {
    const cookieStore = await cookies();
    const session = cookieStore.get('admin_session');
    if (!session || session.value !== 'true') {
        throw new Error('Unauthorized: Admin access required');
    }
}

export async function getPaymentSettingsAction() {
    const docRef = doc(db, SETTINGS_COL, PAYMENT_DOC_ID);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists()) {
        const defaultConfig: PaymentConfig = {
            isEnabled: false,
            activeGateway: 'razorpay',
            razorpay: { keyId: '', keySecret: '' },
            phonepe: { merchantId: '', saltKey: '', saltIndex: '', env: 'TEST' },
            ccavenue: { merchantId: '', accessCode: '', workingKey: '' }
        };
        return defaultConfig;
    }
    
    const data = snapshot.data() || {};

    return {
        isEnabled: data.isEnabled || false,
        activeGateway: data.activeGateway || 'razorpay',
        razorpay: data.razorpay || { keyId: data.razorpayKeyId || '', keySecret: data.razorpayKeySecret || '' },
        phonepe: data.phonepe || { merchantId: '', saltKey: '', saltIndex: '', env: 'TEST' },
        ccavenue: data.ccavenue || { merchantId: '', accessCode: '', workingKey: '' }
    } as PaymentConfig;
}

export async function updatePaymentSettingsAction(config: PaymentConfig) {
    await requireAdmin();
    const docRef = doc(db, SETTINGS_COL, PAYMENT_DOC_ID);
    await setDoc(docRef, config);
    
    revalidatePath('/admin/settings');
    revalidatePath('/checkout');
    return { success: true };
}

export async function getSiteSettingsAction() {
    const docRef = doc(db, SETTINGS_COL, GENERAL_DOC_ID);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists()) {
        const defaultConfig: SiteConfig = {
            isMaintenanceMode: false,
            isBookingsClosed: false,
            pujariName: 'Dhanraj Karde-Patil'
        };
        return defaultConfig;
    }
    
    const data = snapshot.data();
    return {
        isMaintenanceMode: data.isMaintenanceMode ?? false,
        isBookingsClosed: data.isBookingsClosed ?? false,
        pujariName: data.pujariName || 'Dhanraj Karde-Patil',
        showNotice: data.showNotice ?? false,
        noticeText: data.noticeText || 'Welcome to myTuljabhavani - Your Gateway to Devotion!',
        noticeText2: data.noticeText2 || ''
    } as SiteConfig;
}

export async function updateSiteSettingsAction(config: SiteConfig) {
    await requireAdmin();
    const docRef = doc(db, SETTINGS_COL, GENERAL_DOC_ID);
    await setDoc(docRef, config);
    
    revalidatePath('/', 'layout'); // clear all caches to propagate maintenance mode
    return { success: true };
}
