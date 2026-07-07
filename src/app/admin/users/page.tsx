'use client';

import { Skeleton } from 'boneyard-js/react';
import { useEffect, useState } from 'react';
import { getAllUsersAction } from '@/actions/admin';
import { User } from '@/lib/db';
import styles from './page.module.css';
import { UserDetailsModal } from '@/components/admin/UserDetailsModal';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    useEffect(() => {
        getAllUsersAction().then(data => {
            setUsers(data);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <Skeleton name="admin-users" loading={true}>
                <div style={{ width: '100%', minHeight: '100vh', background: '#ffffff' }}>
                    <div style={{ height: '40px', width: '250px', background: '#f1f5f9', marginBottom: '2rem', borderRadius: '8px' }} />
                    <div style={{ height: '400px', width: '100%', background: '#f1f5f9', borderRadius: '16px' }} />
                </div>
            </Skeleton>
        );
    }

    return (
        <Skeleton name="admin-users" loading={false}>
            <div className={styles.container}>
                <h1 className={styles.title}>Registered Users</h1>
            <div className={styles.card}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Devotee Info</th>
                            <th>Registration Date</th>
                            <th>T&C Consent</th>
                            <th>Account Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.phoneNumber}>
                                <td>
                                    <div style={{ fontWeight: 700, color: 'var(--color-maroon)' }}>{user.name || 'Anonymous User'}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{user.phoneNumber}</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{new Date(user.joinedAt).toLocaleDateString('en-IN')}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{new Date(user.joinedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                                </td>
                                <td>
                                    {user.termsAccepted ? (
                                        <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase' }}>✅ Accepted</span>
                                    ) : (
                                        <span style={{ color: '#dc2626', fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase' }}>⏳ Pending</span>
                                    )}
                                </td>
                                <td><span className={styles.status}>Active</span></td>
                                <td>
                                    <button
                                        onClick={() => setSelectedUser(user)}
                                        style={{
                                            background: '#fafafa',
                                            border: '1px solid var(--color-border)',
                                            color: 'var(--color-maroon)',
                                            fontWeight: 700,
                                            fontSize: '0.8rem',
                                            cursor: 'pointer',
                                            padding: '0.5rem 0.75rem',
                                            borderRadius: '6px'
                                        }}
                                    >
                                        View Profile
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>No users found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <UserDetailsModal
                user={selectedUser}
                isOpen={!!selectedUser}
                onClose={() => setSelectedUser(null)}
            />
        </div>
        </Skeleton>
    );
}
