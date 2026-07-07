import { 
    db,
    collection, 
    getDocs, 
    getDoc, 
    setDoc, 
    doc, 
    query, 
    where, 
    updateDoc, 
    deleteDoc,
    orderBy,
    addDoc
} from './firebase';

export interface User {
    id: string;
    phoneNumber: string;
    isAdmin?: boolean;
    name?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    pincode?: string;
    dob?: string;
    isMarried?: boolean;
    anniversaryDate?: string;
    joinedAt: string;
    termsAccepted?: boolean;
    termsAcceptedAt?: string;
}

export interface Devotee {
    name: string;
    gender: 'Male' | 'Female' | 'Other';
    age: number;
    aadharNumber: string; // stored as last-4 masked: XXXX-XXXX-1234
}

export interface RemoteDetails {
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    pin: string;
    state: string;
}

export interface Package {
    price: number;
    name: string;
    description: string;
    imageUrl?: string;
    bestValue?: boolean;
}

export interface Benefit {
    title: string;
    description: string;
    icon?: string;
}

export interface ProcessStep {
    title: string;
    description: string;
}

export interface GroupPujaEvent {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    scheduledTime: string; // ISO string
    status: 'Upcoming' | 'Completed';
    videoUrl?: string;
    packages: Package[];
    benefits?: Benefit[];
    process?: ProcessStep[];
    faqs?: { id: string; question: string; answer: string }[];
    subtitle?: string;
    location?: string;
    badgeText?: string;
    templeInfo?: {
        name: string;
        description: string;
        imageUrl: string;
    };
    participantCount?: string; // e.g. "3,00,000+"
}

export interface Booking {
    id: string;
    pujaId: string;
    pujaName: string;
    date: string;
    slot: string;
    userId: string;
    status: 'confirmed' | 'pending' | 'cancelled' | 'refunded';
    price: number;
    bookedAt: string;
    devotees?: Devotee[];
    bookingMode?: 'Physical' | 'Remote';
    remoteDetails?: RemoteDetails;
    isPaid?: boolean;
    dakshina?: number;
    // New fields for group pujas
    isGroupPuja?: boolean;
    groupPujaId?: string;
    packagePrice?: number;
    refundReason?: string;
}

export interface PujaDetail {
    title: string;
    description: string;
}

export interface Puja {
    id: string;
    name: string;
    description: string;
    price: number;
    duration?: string;
    rating?: number;
    imageId: string;
    details?: PujaDetail[];
    sortOrder?: number;
}

export interface Review {
    id: string;
    pujaId: string;
    userId: string;
    userName: string;
    comment: string;
    rating: number; // User's personal rating (1-5)
    status: 'visible' | 'hidden';
    createdAt: string;
    imageUrl?: string;
}

export interface BlockedSlot {
    date: string;
    slot: string;
}

export interface PaymentConfig {
    isEnabled: boolean;
    activeGateway: 'razorpay' | 'phonepe' | 'ccavenue';
    razorpay: {
        keyId: string;
        keySecret: string;
    };
    phonepe: {
        merchantId: string;
        saltKey: string;
        saltIndex: string;
        env: 'TEST' | 'PROD';
    };
    ccavenue: {
        merchantId: string;
        accessCode: string;
        workingKey: string;
    };
}

export interface SiteConfig {
    isMaintenanceMode: boolean;
    isBookingsClosed: boolean;
    pujariName?: string;
    showNotice?: boolean;
    noticeText?: string;
    noticeText2?: string;
}

// Collection names
export const USERS_COL = 'users';
export const BOOKINGS_COL = 'bookings';
export const PUJAS_COL = 'pujas';
export const REVIEWS_COL = 'reviews';
export const BLOCKED_SLOTS_COL = 'blockedSlots';
export const SETTINGS_COL = 'settings';
export const GROUP_PUJAS_COL = 'groupPujas';
export const HERO_SLIDES_COL = 'heroSlides';

export interface HeroSlide {
    id: string;
    imageUrl: string;
    heading: string;
    subheading: string;
    buttonText: string;
    buttonLink: string;
    order: number;
}

// We'll keep these for legacy reasons or one-time migration, 
// but the app should move to separate collection actions.
// Actually, let's keep getDb/saveDb but have it fetch everything (only for initial phase if needed)
// No, it's better to refactor the actions to be more efficient.
