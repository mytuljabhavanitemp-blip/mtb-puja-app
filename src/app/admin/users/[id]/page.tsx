import { getAdminUserByIdAction } from '@/actions/admin';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from './page.module.css';

export default async function AdminUserDetailsPage({ params }: { params: { id: string } }) {
    const user = await getAdminUserByIdAction(params.id);

    if (!user) {
        notFound();
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Link href="/admin/users" className={styles.backLink}>← Back to Users</Link>
                <h1 className={styles.title}>User Details</h1>
            </div>

            <div className={styles.card}>
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Contact Info</h2>
                    <div className={styles.grid}>
                        <div className={styles.item}>
                            <label>Phone Number</label>
                            <p>{user.phoneNumber}</p>
                        </div>
                        <div className={styles.item}>
                            <label>Joined Date</label>
                            <p>{new Date(user.joinedAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>

                <div className={styles.divider}></div>

                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Personal Details</h2>
                    <div className={styles.grid}>
                        <div className={styles.item}>
                            <label>Full Name</label>
                            <p>{user.name || 'Not Provided'}</p>
                        </div>
                        <div className={styles.item}>
                            <label>Date of Birth</label>
                            <p>{user.dob ? new Date(user.dob).toLocaleDateString() : 'Not Provided'}</p>
                        </div>
                        <div className={styles.item}>
                            <label>Marital Status</label>
                            <p>{user.isMarried ? 'Married' : 'Unmarried'}</p>
                        </div>
                        {user.isMarried && (
                            <div className={styles.item}>
                                <label>Anniversary</label>
                                <p>{user.anniversaryDate ? new Date(user.anniversaryDate).toLocaleDateString() : '-'}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className={styles.divider}></div>

                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Address</h2>
                    <div className={styles.addressBlock}>
                        <p>{user.addressLine1 || 'No address'}</p>
                        {user.addressLine2 && <p>{user.addressLine2}</p>}
                        {(user.city || user.pincode) && (
                            <p>{user.city || '-'} - {user.pincode || '-'}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
