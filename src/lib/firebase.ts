// Auto-enable mock DB when Firebase isn't configured (e.g. on Vercel without env vars)
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DB === 'true' || !process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

let db: any = null;
let firestoreModule: any = null;

if (!USE_MOCK) {
    const { initializeApp, getApps, getApp } = require("firebase/app");
    firestoreModule = require("firebase/firestore");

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
    db = firestoreModule.getFirestore(app);
}

export { db };

let fs: any;
let path: any;
let dbPath = '';

if (typeof window === 'undefined') {
    try {
        fs = require('fs');
        path = require('path');
        dbPath = path.join(process.cwd(), 'local-db.json');
    } catch (e) { }
}

function getSeedData() {
    return {
        pujas: [
            { id: '1', name: 'Satyanarayan Puja', description: 'Seek blessings for prosperity with Satyanarayan Katha.', price: 2100, duration: '2-3 hours', imageId: 'satyanarayan', sortOrder: 0 },
            { id: '2', name: 'Ganesh Puja', description: 'Begin new ventures with blessings of Lord Ganesha.', price: 1500, duration: '1-2 hours', imageId: 'ganesh', sortOrder: 1 },
            { id: '3', name: 'Griha Pravesh', description: 'Consecrate your new home with traditional rituals.', price: 5100, duration: '3-4 hours', imageId: 'griha-pravesh', sortOrder: 2 },
            { id: '4', name: 'Rudra Abhishek', description: 'Appease Lord Shiva for health and protection.', price: 3100, duration: '2 hours', imageId: 'rudra', sortOrder: 3 }
        ],
        groupPujas: [{
            id: "sample-puja", title: "Grand Tuljabhavani Abhishek & Aarti", subtitle: "Sunday Special Abhishek",
            description: "Participate in the auspicious Grand Tuljabhavani Abhishek.",
            imageUrl: "https://images.unsplash.com/photo-1608976478546-4c4db3cc688a?auto=format&fit=crop&w=800&q=80",
            scheduledTime: "2026-12-31T18:30:00.000Z", status: "Upcoming", badgeText: "Sunday Special",
            location: "Tuljapur Temple, Maharashtra", participantCount: "4,50,000+",
            templeInfo: { name: "Tuljabhavani Mandir", description: "One of the 51 Shakti Peethas.", imageUrl: "https://images.unsplash.com/photo-1608976478546-4c4db3cc688a?auto=format&fit=crop&w=800&q=80" },
            benefits: [
                { title: "Prosperity", description: "Remove financial blockages.", icon: "Coins" },
                { title: "Health & Peace", description: "Heal physical ailments.", icon: "Heart" },
                { title: "Protection", description: "Shield from negative energies.", icon: "Shield" }
            ],
            process: [
                { title: "Sankalp", description: "Your name and gotra are chanted." },
                { title: "Abhishek", description: "Panchamrut abhishek with mantras." },
                { title: "Aarti & Blessings", description: "Maha Aarti and blessings." }
            ],
            packages: [
                { name: "Basic Family Pack", price: 501, description: "Sankalp and Puja for one family member." },
                { name: "Grand Devotee Pack", price: 1101, description: "Personal Sankalp, Abhishek, Prasad." }
            ],
            faqs: [
                { id: "q1", question: "Will my name be chanted?", answer: "Yes." },
                { id: "q2", question: "How do I watch the recording?", answer: "Link in your account." }
            ]
        }],
        heroSlides: [],
        settings: [
            { id: "generalConfig", isMaintenanceMode: false, isBookingsClosed: false, pujariName: "Dhanraj Karde-Patil", showNotice: true, noticeText: "Welcome to myTuljabhavani!" },
            { id: "paymentConfig", isEnabled: false, activeGateway: "razorpay", razorpay: { keyId: "", keySecret: "" } }
        ],
        bookings: [], reviews: [], users: [], blockedSlots: []
    };
}

let memoryDb: any = null;

function readLocalDb() {
    if (!fs || !fs.existsSync) return getSeedData();
    if (!fs.existsSync(dbPath)) {
        try {
            fs.writeFileSync(dbPath, JSON.stringify(getSeedData(), null, 2), 'utf-8');
        } catch (e) {
            // Read-only filesystem (Vercel serverless) — use in-memory copy
            if (!memoryDb) memoryDb = getSeedData();
            return memoryDb;
        }
        return getSeedData();
    }
    try { return JSON.parse(fs.readFileSync(dbPath, 'utf-8')); } catch (e) { return getSeedData(); }
}

function writeLocalDb(data: any) {
    if (!fs || !fs.writeFileSync) { memoryDb = data; return; }
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
        memoryDb = data;
    }
}

// Wrapper function exports

export const collection = (firestoreDb: any, pathName: string): any => {
    if (USE_MOCK) return { __mockType: 'collection', path: pathName };
    return firestoreModule.collection(firestoreDb, pathName);
};

export const doc = (dbOrCol: any, pathOrId: string, id?: string): any => {
    if (USE_MOCK) {
        if (dbOrCol && dbOrCol.__mockType === 'collection') return { __mockType: 'doc', path: dbOrCol.path, id: pathOrId };
        return { __mockType: 'doc', path: pathOrId, id: id || '' };
    }
    if (dbOrCol && dbOrCol.type === 'collection') return firestoreModule.doc(dbOrCol, pathOrId);
    return firestoreModule.doc(dbOrCol, pathOrId, id || '');
};

export const query = (ref: any, ...constraints: any[]): any => {
    if (USE_MOCK) return { __mockType: 'query', ref, constraints };
    return firestoreModule.query(ref, ...constraints);
};

export const where = (field: string, op: string, value: any): any => {
    if (USE_MOCK) return { type: 'where', field, op, value };
    return firestoreModule.where(field, op as any, value);
};

export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc'): any => {
    if (USE_MOCK) return { type: 'orderBy', field, direction };
    return firestoreModule.orderBy(field, direction);
};

export const getDoc = async (docRef: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const collectionData = dbData[docRef.path] || [];
        const docData = collectionData.find((d: any) => d.id === docRef.id);
        return { exists: () => !!docData, id: docRef.id, data: () => docData ? { ...docData } : undefined };
    }
    return firestoreModule.getDoc(docRef);
};

export const getDocs = async (queryOrRef: any): Promise<any> => {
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
                        const v = item[field];
                        if (op === '==') return v === value;
                        if (op === '!=') return v !== value;
                        if (op === '>') return v > value;
                        if (op === '>=') return v >= value;
                        if (op === '<') return v < value;
                        if (op === '<=') return v <= value;
                        return true;
                    });
                }
            }
            const orderByConstraint = constraints.find((c: any) => c.type === 'orderBy');
            if (orderByConstraint) {
                const { field, direction } = orderByConstraint;
                collectionData.sort((a: any, b: any) => {
                    const va = a[field], vb = b[field];
                    if (va === undefined || vb === undefined) return 0;
                    return typeof va === 'string' ? (direction === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)) : (direction === 'asc' ? va - vb : vb - va);
                });
            }
        }
        const docs = collectionData.map((d: any) => ({ id: d.id, exists: () => true, data: () => ({ ...d }) }));
        return { docs, empty: docs.length === 0, size: docs.length, forEach: (cb: any) => docs.forEach(cb) };
    }
    return firestoreModule.getDocs(queryOrRef);
};

export const addDoc = async (collectionRef: any, data: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        if (!dbData[collectionRef.path]) dbData[collectionRef.path] = [];
        const newId = Math.random().toString(36).substring(2, 9);
        dbData[collectionRef.path].push({ id: newId, ...data });
        writeLocalDb(dbData);
        return { id: newId };
    }
    return firestoreModule.addDoc(collectionRef, data);
};

export const setDoc = async (docRef: any, data: any, options?: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        if (!dbData[docRef.path]) dbData[docRef.path] = [];
        const idx = dbData[docRef.path].findIndex((d: any) => d.id === docRef.id);
        const merged = options?.merge ? { ...(idx > -1 ? dbData[docRef.path][idx] : {}), ...data } : { ...data };
        merged.id = docRef.id;
        if (idx > -1) dbData[docRef.path][idx] = merged;
        else dbData[docRef.path].push(merged);
        writeLocalDb(dbData);
        return { success: true };
    }
    return firestoreModule.setDoc(docRef, data, options);
};

export const updateDoc = async (docRef: any, updates: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const arr = dbData[docRef.path] || [];
        const idx = arr.findIndex((d: any) => d.id === docRef.id);
        if (idx > -1) { arr[idx] = { ...arr[idx], ...updates }; writeLocalDb(dbData); }
        return { success: true };
    }
    return firestoreModule.updateDoc(docRef, updates);
};

export const deleteDoc = async (docRef: any): Promise<any> => {
    if (USE_MOCK) {
        const dbData = readLocalDb();
        const arr = dbData[docRef.path] || [];
        dbData[docRef.path] = arr.filter((d: any) => d.id !== docRef.id);
        writeLocalDb(dbData);
        return { success: true };
    }
    return firestoreModule.deleteDoc(docRef);
};
