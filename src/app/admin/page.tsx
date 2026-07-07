'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { verifyAdminPinAction } from '@/actions/admin';
import { Button } from '@/components/ui/Button';

export default function AdminLoginPage() {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await verifyAdminPinAction(pin);
        if (res.success) {
            router.push('/admin/dashboard');
        } else {
            setError('Invalid PIN');
        }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
            <form onSubmit={handleLogin} style={{ background: 'white', padding: '3rem', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
                <h1 style={{ marginBottom: '2rem', textAlign: 'center', color: '#800000' }}>Admin Access</h1>
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Enter PIN</label>
                    <input
                        type="password"
                        value={pin}
                        onChange={e => setPin(e.target.value)}
                        placeholder="Enter PIN"
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #ddd' }}
                    />
                    {error && <p style={{ color: 'red', marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</p>}
                </div>
                <Button type="submit" style={{ width: '100%', justifyContent: 'center' }}>Login</Button>
            </form>
        </div>
    );
}
