'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { loginUserAction } from '@/actions/auth';
import { User } from '@/lib/db';

interface AuthContextType {
    user: User | null;
    isLoginOpen: boolean;
    openLogin: () => void;
    closeLogin: () => void;
    login: (phoneNumber: string, acceptedTerms?: boolean) => Promise<{ success: boolean; requireTerms?: boolean; isNewUser?: boolean }>;
    logout: () => void;
    loading: boolean;
    updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const openLogin = () => setIsLoginOpen(true);
    const closeLogin = () => setIsLoginOpen(false);

    const login = async (phoneNumber: string, acceptedTerms: boolean = false) => {
        // Call server action to register/log user
        const res = await loginUserAction(phoneNumber, acceptedTerms);

        if (res.success && res.user) {
            setUser(res.user);
            localStorage.setItem('divine_user', JSON.stringify(res.user));
            if (!res.isNewUser) {
                closeLogin();
            }
        }

        return res;
    };

    const updateUser = (updates: Partial<User>) => {
        setUser(prev => {
            if (!prev) return prev;
            const updated = { ...prev, ...updates };
            localStorage.setItem('divine_user', JSON.stringify(updated));
            return updated;
        });
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('divine_user');
    };

    // Check for persisted session on mount
    useEffect(() => {
        const stored = localStorage.getItem('divine_user');
        if (stored) {
            try {
                setUser(JSON.parse(stored) as User);
            } catch (e) {
                console.error('Failed to parse user session', e);
            }
        }
        setLoading(false);
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoginOpen, openLogin, closeLogin, login, logout, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}


export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
