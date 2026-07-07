import { initializeApp, getApps, getApp } from "firebase/app";
import * as firestore from "firebase/firestore";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = firestore.getFirestore(app);

export { db };

// Toggle mock database for local development to bypass Firebase permission/network issues
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DB === 'true';

let fs: any;
let path: any;
let dbPath = '';

if (typeof window === 'undefined') {
    try {
        fs = require('fs');
        path = require('path');
        dbPath = path.join(process.cwd(), 'local-db.json');
    } catch (e) {
        // Fallback for bundlers
    }
}

function readLocalDb() {
    if (!fs || !fs.existsSync) return {};
    if (!fs.existsSync(dbPath)) {
        const seedData = {
            pujas: [
                {
                    id: '1',
                    name: 'Satyanarayan Puja',
                    description: 'Seek blessings for prosperity and well-being with the divine Satyanarayan Katha.',
                    price: 2100,
                    duration: '2-3 hours',
                    imageId: 'satyanarayan',
                    sortOrder: 0
                },
                {
                    id: '2',
                    name: 'Ganesh Puja',
                    description: 'Begin new ventures with the blessings of Lord Ganesha, the remover of obstacles.',
                    price: 1500,
                    duration: '1-2 hours',
                    imageId: 'ganesh',
                    sortOrder: 1
                },
                {
                    id: '3',
                    name: 'Griha Pravesh',
                    description: 'Consecrate your new home with traditional rituals for peace and happiness.',
                    price: 5100,
                    duration: '3-4 hours',
                    imageId: 'griha-pravesh',
                    sortOrder: 2
                },
                {
                    id: '4',
                    name: 'Rudra Abhishek',
                    description: 'Appease Lord Shiva with the powerful Rudra Abhishek for health and protection.',
                    price: 3100,
                    duration: '2 hours',
                    imageId: 'rudra',
                    sortOrder: 3
                }
            ],
            groupPujas: [
                {
                    id: "sample-puja",
                    title: "Grand Tuljabhavani Abhishek & Aarti",
                    subtitle: "Sunday Special Abhishek",
                    description: "Participate in the auspicious Grand Tuljabhavani Abhishek and seek divine blessings for health, wealth, and prosperity. This special ritual will be performed by senior priests at the historic Tuljapur temple on your behalf.",
                    imageUrl: "https://images.unsplash.com/photo-1608976478546-4c4db3cc688a?auto=format&fit=crop&w=800&q=80",
                    scheduledTime: "2026-12-31T18:30:00.000Z",
                    status: "Upcoming",
                    badgeText: "Sunday Special",
                    location: "Tuljapur Temple, Maharashtra",
                    participantCount: "4,50,000+",
                    templeInfo: {
                        name: "Tuljabhavani Mandir",
                        description: "The historic Tuljabhavani Temple is situated in Tuljapur. It is one of the 51 Shakti Peethas of Goddess Durga, known for fulfilling the desires of her devotees.",
                        imageUrl: "https://images.unsplash.com/photo-1608976478546-4c4db3cc688a?auto=format&fit=crop&w=800&q=80"
                    },
                    benefits: [
                        { title: "Prosperity", description: "Attract wealth, success, and remove financial blockages.", icon: "Coins" },
                        { title: "Health & Peace", description: "Heal physical ailments and bring peace of mind to your family.", icon: "Heart" },
                        { title: "Protection", description: "Shield yourself and your loved ones from negative energies.", icon: "Shield" }
                    ],
                    process: [
                        { title: "Sankalp", description: "The priests will chant your name and gotra during the initial resolution (Sankalp)." },
                        { title: "Abhishek", description: "Panchamrut abhishek will be offered to the deity with sacred mantras." },
                        { title: "Aarti & Blessings", description: "Maha Aarti will be performed, followed by chanting for your family's well-being." }
                    ],
                    packages: [
                        { name: "Basic Family Pack", price: 501, description: "Sankalp and Puja on behalf of one family member." },
                        { name: "Grand Devotee Pack", price: 1101, description: "Personal Sankalp, detailed Abhishek, and dry-fruit Prasad sent to your address." }
                    ],
                    faqs: [
                        { id: "q1", question: "Will my name be chanted?", answer: "Yes, your name and gotra will be chanted during the Sankalp ritual." },
                        { id: "q2", question: "How do I watch the recording?", answer: "A link to the video recording will be available in your account section after the puja is completed." }
                    ]
                }
            ],
            heroSlides: [],
            settings: [
                {
                    id: "generalConfig",
                    isMaintenanceMode: false,
                    isBookingsClosed: false,
                    pujariName: "Dhanraj Karde-Patil",
                    showNotice: true,
                    noticeText: "Welcome to myTuljabhavani - Your Gateway to Devotion!"
                },
                {
                    id: "paymentConfig",
                    isEnabled: false,
                    activeGateway: "razorpay",
                    razorpay: { keyId: "", keySecret: "" }
                }
            ],
            bookings: [],
            reviews: [],
            users: [],
            blockedSlots: []
        };
        fs.writeFileSync(dbPath, JSON.stringify(seedData, null, 2), 'utf-8');
        return seedData;
    }
    try {
        return JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    } catch (e) {
        return {};
    }
}

function writeLocalDb(data: any) {
    if (!fs || !fs.writeFileSync) return;
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

// Wrapper function exports

export const collection = (firestoreDb: any, pathName: string): any => {
    if (USE_MOCK) {
        return { __mockType: 'collection', path: pathName };
    }
    return firestore.collection(firestoreDb, pathName);
};

export const doc = (dbOrCol: any, pathOrId: string, id?: string): any => {
    if (USE_MOCK) {
        if (dbOrCol && dbOrCol.__mockType === 'collection') {
            return { __mockType: 'doc', path: dbOrCol.path, id: pathOrId };
        }
        return { __mockType: 'doc', path: pathOrId, id: id || '' };
    }
    if (dbOrCol && dbOrCol.type === 'collection') {
        return firestore.doc(dbOrCol, pathOrId);
    }
    return firestore.doc(dbOrCol, pathOrId, id || '');
};

export const query = (ref: any, ...constraints: any[]): any => {
    if (USE_MOCK) {
        return { __mockType: 'query', ref, constraints };
    }
    return firestore.query(ref, ...constraints);
};

export const where = (field: string, op: string, value: any): any => {
    if (USE_MOCK) {
        return { type: 'where', field, op, value };
    }
    return firestore.where(field, op as any, value);
};

export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc'): any => {
    if (USE_MOCK) {
        return { type: 'orderBy', field, direction };
    }
    return firestore.orderBy(field, direction);
};

export const getDoc = async (docRef: any): Promise<firestore.DocumentSnapshot<firestore.DocumentData, firestore.DocumentData>> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const collectionData = dbData[docRef.path] || [];
        const docData = collectionData.find((d: any) => d.id === docRef.id);
        
        return {
            exists: () => !!docData,
            id: docRef.id,
            data: () => docData ? { ...docData } : undefined
        } as any;
    }
    return firestore.getDoc(docRef);
};

export const getDocs = async (queryOrRef: any): Promise<firestore.QuerySnapshot<firestore.DocumentData, firestore.DocumentData>> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const pathName = queryOrRef.__mockType === 'query' ? queryOrRef.ref.path : queryOrRef.path;
        let collectionData = [...(dbData[pathName] || [])];
        
        if (queryOrRef.__mockType === 'query') {
            const constraints = queryOrRef.constraints || [];
            for (const c of constraints) {
                if (c.type === 'where') {
                    const { field, op, value } = c;
                    collectionData = collectionData.filter((item: any) => {
                        const itemValue = item[field];
                        if (op === '==') return itemValue === value;
                        if (op === '!=') return itemValue !== value;
                        if (op === '>') return itemValue > value;
                        if (op === '>=') return itemValue >= value;
                        if (op === '<') return itemValue < value;
                        if (op === '<=') return itemValue <= value;
                        return true;
                    });
                }
            }
            // Apply orderBy
            const orderByConstraint = constraints.find((c: any) => c.type === 'orderBy');
            if (orderByConstraint) {
                const { field, direction } = orderByConstraint;
                collectionData.sort((a: any, b: any) => {
                    const valA = a[field];
                    const valB = b[field];
                    if (valA === undefined || valB === undefined) return 0;
                    if (typeof valA === 'string' && typeof valB === 'string') {
                        return direction === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
                    }
                    return direction === 'asc' ? valA - valB : valB - valA;
                });
            }
        }
        
        const docs = collectionData.map((d: any) => ({
            id: d.id,
            exists: () => true,
            data: () => ({ ...d })
        }));
        
        return {
            docs,
            empty: docs.length === 0,
            size: docs.length,
            forEach: (callback: any) => docs.forEach(callback)
        } as any;
    }
    return firestore.getDocs(queryOrRef);
};

export const addDoc = async (collectionRef: any, data: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        if (!dbData[collectionRef.path]) {
            dbData[collectionRef.path] = [];
        }
        const newId = Math.random().toString(36).substring(2, 11);
        const newDoc = { id: newId, ...data };
        dbData[collectionRef.path].push(newDoc);
        writeLocalDb(dbData);
        return { id: newId };
    }
    return firestore.addDoc(collectionRef, data);
};

export const setDoc = async (docRef: any, data: any, options?: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        if (!dbData[docRef.path]) {
            dbData[docRef.path] = [];
        }
        const index = dbData[docRef.path].findIndex((d: any) => d.id === docRef.id);
        const docData = index > -1 ? dbData[docRef.path][index] : {};
        
        const mergedData = options && options.merge ? { ...docData, ...data } : { ...data };
        mergedData.id = docRef.id;
        
        if (index > -1) {
            dbData[docRef.path][index] = mergedData;
        } else {
            dbData[docRef.path].push(mergedData);
        }
        writeLocalDb(dbData);
        return { success: true };
    }
    return firestore.setDoc(docRef, data, options);
};

export const updateDoc = async (docRef: any, updates: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const collectionData = dbData[docRef.path] || [];
        const index = collectionData.findIndex((d: any) => d.id === docRef.id);
        if (index > -1) {
            dbData[docRef.path][index] = { ...collectionData[index], ...updates };
            writeLocalDb(dbData);
        }
        return { success: true };
    }
    return firestore.updateDoc(docRef, updates);
};

export const deleteDoc = async (docRef: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const collectionData = dbData[docRef.path] || [];
        dbData[docRef.path] = collectionData.filter((d: any) => d.id !== docRef.id);
        writeLocalDb(dbData);
        return { success: true };
    }
    return firestore.deleteDoc(docRef);
};
