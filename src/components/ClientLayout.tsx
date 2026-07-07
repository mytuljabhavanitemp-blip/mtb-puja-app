'use client';

import { usePathname } from 'next/navigation';
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/context/AuthContext";
import { LoginModal } from "@/components/auth/LoginModal";
import { TermsModal } from "@/components/TermsModal";

export function ClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith('/admin');

    return (
        <AuthProvider>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                {!isAdmin && <Header />}
                {!isAdmin && <LoginModal />}
                {!isAdmin && <TermsModal />}
                <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {children}
                </main>
                {!isAdmin && <Footer />}
            </div>
        </AuthProvider>
    );
}
