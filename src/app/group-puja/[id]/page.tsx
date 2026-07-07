'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { getGroupPujaByIdAction, joinGroupPujaAction } from '@/actions/groupPujas';
import { getPujaReviewsAction } from '@/actions/reviews';
import { useAuth } from '@/context/AuthContext';
import { GroupPujaEvent, Package, Review } from '@/lib/db';
import styles from './page.module.css';
import { Skeleton } from 'boneyard-js/react';
import { 
    ChevronDown, 
    Star, 
    Info, 
    ListCheck, 
    Package as PackageIcon, 
    MessageSquare, 
    HelpCircle, 
    Heart,
    MapPin,
    Calendar as CalendarIcon,
    ArrowRight,
    Sun,
    Power,
    Shield,
    Coins,
    UserCircle,
    PlayCircle
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
    Heart: Heart,
    Sun: Sun,
    Power: Power,
    Shield: Shield,
    Coins: Coins
};

function CountdownTimer({ targetDate }: { targetDate: string }) {
    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    } | null>(null);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(targetDate) - +new Date();
            
            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                });
            } else {
                setTimeLeft(null);
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [targetDate]);

    if (!timeLeft) return <div style={{ color: '#ef4444', fontWeight: 600 }}>Participation Closed</div>;

    const units = [
        { label: 'Day', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Mins', value: timeLeft.minutes },
        { label: 'Secs', value: timeLeft.seconds },
    ];

    return (
        <div className={styles.timerBlocks}>
            {units.map((u, i) => (
                <div key={i} className={styles.timerBlock}>
                    <div className={styles.timerValue}>{u.value}</div>
                    <div className={styles.timerLabel}>{u.label}</div>
                </div>
            ))}
        </div>
    );
}

export default function GroupPujaDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [event, setEvent] = useState<GroupPujaEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
    const [activeTab, setActiveTab] = useState<'About' | 'Benefits' | 'Process' | 'Packages' | 'Reviews' | 'FAQ'>('About');
    const [reviews, setReviews] = useState<Review[]>([]);
    const [openFaq, setOpenFaq] = useState<string | null>(null);
    const [showCheckout, setShowCheckout] = useState(false);
    const [checkoutPkg, setCheckoutPkg] = useState<Package | null>(null);
    const [checkoutName, setCheckoutName] = useState('');
    const [checkoutPhone, setCheckoutPhone] = useState('');
    const [checkoutAddress, setCheckoutAddress] = useState('');
    const [checkoutCity, setCheckoutCity] = useState('');
    const [checkoutState, setCheckoutState] = useState('');
    const [checkoutPin, setCheckoutPin] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user, openLogin, loading: authLoading } = useAuth();

    useEffect(() => {
        if (user) {
            setCheckoutName(user.name || '');
            setCheckoutPhone(user.phoneNumber || '');
            setCheckoutAddress(user.addressLine1 ? `${user.addressLine1}${user.addressLine2 ? ', ' + user.addressLine2 : ''}` : '');
            setCheckoutCity(user.city || '');
            setCheckoutPin(user.pincode || '');
        }
    }, [user]);

    const tabs = [
        { id: 'About', label: 'About Puja', icon: <Info size={18} /> },
        { id: 'Benefits', label: 'Benefits', icon: <Heart size={18} /> },
        { id: 'Process', label: 'Process', icon: <ListCheck size={18} /> },
        { id: 'Packages', label: 'Packages', icon: <PackageIcon size={18} /> },
        { id: 'Reviews', label: 'Reviews', icon: <MessageSquare size={18} /> },
        { id: 'FAQ', label: 'FAQ', icon: <HelpCircle size={18} /> },
    ] as const;

    useEffect(() => {
        getGroupPujaByIdAction(id).then(data => {
            setEvent(data);
            if (data && data.packages.length > 0) {
                setSelectedPackage(data.packages[0]);
            }
            setLoading(false);
        });
        getPujaReviewsAction(`group_${id}`).then(setReviews);
    }, [id]);

    const handleJoin = (pkg?: Package) => {
        const target = pkg || selectedPackage;
        if (!target) return;
        if (!event) return;
        if (new Date(event.scheduledTime).getTime() <= Date.now()) {
            alert('This puja has already passed. Bookings are no longer available.');
            return;
        }
        if (!user) { openLogin(); return; }
        setCheckoutPkg(target);
        setShowCheckout(true);
    };

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) { openLogin(); return; }
        if (!event || !checkoutPkg) return;

        setIsSubmitting(true);
        try {
            const currentEvent = await getGroupPujaByIdAction(id);
            if (!currentEvent || currentEvent.status !== 'Upcoming') {
                alert('This puja is no longer accepting participations.');
                setShowCheckout(false);
                return;
            }

            const remoteDetails = {
                name: checkoutName,
                phone: checkoutPhone,
                email: '',
                address: checkoutAddress,
                city: checkoutCity,
                state: checkoutState,
                pin: checkoutPin
            };

            const result = await joinGroupPujaAction(event, checkoutPkg, user.phoneNumber, remoteDetails);
            if (result.success) {
                alert('Participation confirmed! You can now view this in your dashboard.');
                setShowCheckout(false);
                router.push('/dashboard');
            } else {
                alert('Failed to confirm participation. Please try again.');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('An error occurred during checkout.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Skeleton name="group-puja-details" loading={true}>
                <div className={styles.container}>
                    <div style={{ height: '20px', background: '#eee', width: '300px', marginBottom: '2rem', borderRadius: '4px' }} />
                    <div className={styles.heroGrid} style={{ opacity: 0.1 }}>
                        <div style={{ height: '450px', background: '#ccc', borderRadius: '24px' }} />
                        <div style={{ padding: '1rem' }}>
                            <div style={{ height: '24px', background: '#ccc', width: '40%', marginBottom: '1rem' }} />
                            <div style={{ height: '48px', background: '#ccc', width: '90%', marginBottom: '1.5rem' }} />
                            <div style={{ height: '120px', background: '#ccc', width: '100%', marginBottom: '2.5rem' }} />
                            <div style={{ height: '60px', background: '#ccc', width: '100%' }} />
                        </div>
                    </div>
                </div>
            </Skeleton>
        );
    }

    if (!event) return <div className={styles.container}>Event not found</div>;

    return (
        <Skeleton name="group-puja-details" loading={false}>
            <div className={styles.container}>
                <div className={styles.breadcrumbs}>
                    <span onClick={() => router.push('/')}>Home</span>
                    <span className={styles.separator}>›</span>
                    <span onClick={() => router.push('/group-puja')}>Group Puja</span>
                    <span className={styles.separator}>›</span>
                    <span className={styles.activeBreadcrumb}>{event.title}</span>
                </div>

                <div className={styles.heroGrid}>
                    {/* Left Column: Interactive Image */}
                    <div className={styles.heroImageSection}>
                        {event.imageUrl ? (
                            <img src={event.imageUrl} alt={event.title} className={styles.heroImage} />
                        ) : (
                            <div className={styles.heroImagePlaceholder}></div>
                        )}
                        <div className={styles.imageOverlays}>
                            {event.badgeText && (
                                <div className={styles.heroBadge} style={{ background: '#f59e0b', color: '#fff', fontWeight: 800 }}>{event.badgeText}</div>
                            )}
                            <div className={styles.bottomOverlay}>
                                <h2 className={styles.imageTitle}>{event.title}</h2>
                                <div className={styles.swipeIndicator}>
                                    <span>SWIPE</span>
                                    <div className={styles.swipeCircle}>
                                        <ArrowRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Key Info */}
                    <div className={styles.heroInfoSection}>
                        {event.subtitle && (
                            <div className={styles.heroSubtitle}>{event.subtitle}</div>
                        )}
                        <h1 className={styles.heroMainTitle}>{event.title}</h1>
                        <p className={styles.heroShortDesc}>
                            {event.description.length > 200 
                                ? event.description.substring(0, 200) + '...' 
                                : event.description}
                        </p>

                        <div className={styles.heroMetaList}>
                            <div className={styles.heroMetaItem}>
                                <MapPin size={18} className={styles.metaIcon} />
                                <span>{event.location}</span>
                            </div>
                            <div className={styles.heroMetaItem}>
                                <CalendarIcon size={18} className={styles.metaIcon} />
                                <span>{new Date(event.scheduledTime).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'long',
                                    weekday: 'long'
                                })}</span>
                            </div>
                        </div>

                        <div className={styles.countdownWrapper}>
                            <div className={styles.countdownLabel}>Puja participation will close in :</div>
                            <CountdownTimer targetDate={event.scheduledTime} />
                        </div>

                        <div className={styles.trustSection}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div className={styles.avatarGroup}>
                                    {[1,2,3,4].map(i => (
                                        <img key={i} src={`/images/avatar-${i}.jpg`} alt="Devotee" className={styles.trustAvatar} />
                                    ))}
                                    <div className={styles.trustAvatar} style={{ background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#64748b' }}>+7K</div>
                                </div>
                                <div className={styles.trustStats}>
                                    <div className={styles.trustRating}>
                                        <Star size={14} fill="#f59e0b" />
                                        <span>4.9 (7K+ ratings)</span>
                                    </div>
                                    <div className={styles.devoteeCount}>
                                        <strong>{event.participantCount || '3,00,000+'}</strong> Devotees joined
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className={styles.heroCTA} onClick={() => {
                            setActiveTab('Packages');
                            document.getElementById('tabs-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}>
                            Select puja package <ArrowRight size={20} />
                        </button>
                    </div>
                </div>

                <div id="tabs-section" className={styles.tabContainer}>
                    <div className={styles.tabBar}>
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                className={`${styles.tabBtn} ${activeTab === tab.id ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className={styles.tabContent}>
                        {activeTab === 'About' && (
                            <div className={styles.tabPane}>
                                <h3 className={styles.paneTitle}>About {event.title}</h3>
                                <div className={styles.richText}>
                                    {event.description.split('\n').map((para, i) => (
                                        <p key={i} style={{ marginBottom: '1.25rem' }}>{para}</p>
                                    ))}
                                </div>
                                
                                {event.templeInfo && (
                                    <div className={styles.templeSection}>
                                        <div className={styles.templeGrid}>
                                            {event.templeInfo.imageUrl ? (
                                                <div className={styles.templeImageCont}>
                                                    <img src={event.templeInfo.imageUrl} alt={event.templeInfo.name} />
                                                </div>
                                            ) : (
                                                <div className={styles.templeImagePlaceholder}></div>
                                            )}
                                            <div className={styles.templeTextCont}>
                                                <h4 className={styles.templeName}>{event.templeInfo.name}</h4>
                                                <p>{event.templeInfo.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'Benefits' && (
                            <div className={styles.tabPane}>
                                <h3 className={styles.paneTitle}>Puja Benefits</h3>
                                {Array.isArray(event.benefits) ? (
                                    <div className={styles.benefitsGrid}>
                                        {event.benefits.map((benefit, i) => {
                                            const IconComp = ICON_MAP[benefit.icon || 'Heart'] || Heart;
                                            return (
                                                <div key={i} className={styles.benefitCard}>
                                                    <div className={styles.benefitIconBox}>
                                                        <IconComp size={24} />
                                                    </div>
                                                    <h4 className={styles.benefitTitle}>{benefit.title}</h4>
                                                    <p>{benefit.description}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className={styles.richText}>
                                        <p>{event.benefits}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'Process' && (
                            <div className={styles.tabPane}>
                                <h3 className={styles.paneTitle}>Puja Process / Vidhi</h3>
                                {Array.isArray(event.process) ? (
                                    <div className={styles.processSteps}>
                                        {event.process.map((step, i) => (
                                            <div key={i} className={styles.processStep}>
                                                <div className={styles.stepNumber}>{i + 1}</div>
                                                <div className={styles.stepInfo}>
                                                    <h4 className={styles.stepTitle}>{step.title}</h4>
                                                    <p>{step.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.richText}>
                                        <p>{event.process}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'Packages' && (
                            <div className={styles.tabPane}>
                                <h3 className={styles.paneTitle}>Select Your Participation Package</h3>
                                <div className={styles.packageGrid}>
                                    {event.packages.map((pkg, i) => (
                                        <div 
                                            key={i} 
                                            className={`${styles.pkgCard} ${selectedPackage?.name === pkg.name ? styles.pkgSelected : ''}`}
                                            onClick={() => setSelectedPackage(pkg)}
                                        >
                                            {pkg.bestValue && <div className={styles.pkgBadge}>BEST VALUE</div>}
                                            <div className={styles.pkgHeader}>
                                                <h4 className={styles.pkgTitle}>{pkg.name}</h4>
                                                <div className={styles.pkgPrice}>₹ {pkg.price}</div>
                                            </div>
                                            <p className={styles.pkgDesc}>{pkg.description}</p>
                                            <button 
                                                className={styles.pkgAction}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleJoin(pkg);
                                                }}
                                            >
                                                Participate Now
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Reviews' && (
                            <div className={styles.tabPane}>
                                <h3 className={styles.paneTitle}>Reviews & Ratings</h3>
                                
                                <div className={styles.reviewsLayout}>
                                    <div className={styles.reviewsLeft}>
                                        <div className={styles.videoPlayer}>
                                            <div className={styles.videoPlaceholder}>
                                                <PlayCircle size={64} color="white" />
                                                <span>Watch Puja Testimonial</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={styles.reviewsRight}>
                                        <div className={styles.ratingBox}>
                                            <div className={styles.ratingValue}>4.9</div>
                                            <div className={styles.starRow}>
                                                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                                                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                                                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                                                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                                                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                                            </div>
                                            <div className={styles.ratingLabel}>7K+ Ratings</div>
                                        </div>
                                        <div className={styles.devoteeMetric}>
                                            <strong>{event.participantCount || '3,00,000+'}</strong>
                                            <span>Devotees participated in this puja</span>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.reviewsList}>
                                    {reviews.length > 0 ? (
                                        reviews.map((r) => (
                                            <div key={r.id} className={styles.reviewCard}>
                                                <div className={styles.reviewHeader}>
                                                    <UserCircle className={styles.reviewerAvatar} />
                                                    <div className={styles.reviewerInfo}>
                                                        <div className={styles.reviewerName}>{r.userName}</div>
                                                        <div className={styles.reviewDate}>{new Date(r.createdAt).toLocaleDateString()}</div>
                                                    </div>
                                                    <div className={styles.reviewRating}>
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} size={14} fill={i < r.rating ? "#f59e0b" : "none"} color="#f59e0b" />
                                                        ))}
                                                    </div>
                                                </div>
                                                <p className={styles.reviewBody}>{r.comment}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className={styles.emptyText}>No reviews yet. Be the first to participate!</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'FAQ' && (
                            <div className={styles.tabPane}>
                                <h3 className={styles.paneTitle}>Frequently Asked Questions</h3>
                                {event.faqs && event.faqs.length > 0 ? (
                                    <div className={styles.faqList}>
                                        {event.faqs.map((faq) => (
                                            <div key={faq.id} className={styles.faqItem}>
                                                <button 
                                                    className={styles.faqHeader}
                                                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                                                >
                                                    {faq.question}
                                                    <ChevronDown size={20} style={{ transform: openFaq === faq.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                                </button>
                                                {openFaq === faq.id && (
                                                    <div className={styles.faqAnswer}>{faq.answer}</div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className={styles.emptyText}>No questions listed for this puja yet.</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showCheckout && checkoutPkg && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, padding: '1rem'
                }} onClick={() => { if (!isSubmitting) setShowCheckout(false) }}>
                    <div style={{
                        background: '#ffffff', borderRadius: '24px', width: '100%',
                        maxWidth: '560px', maxHeight: '90vh', overflow: 'hidden',
                        display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ color: 'var(--color-maroon)', margin: 0, fontSize: '1.3rem' }}>Confirm Participation</h2>
                            <button onClick={() => { if (!isSubmitting) setShowCheckout(false) }}
                                style={{ background: '#f1f5f9', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '1.3rem', color: '#64748b' }}>×</button>
                        </div>

                        <div style={{ padding: '1.5rem 2rem', background: '#fff7ed', borderBottom: '1px solid #ffedd5' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                                <span style={{ color: '#1e293b' }}>{checkoutPkg.name}</span>
                                <span style={{ color: '#f97316' }}>₹{checkoutPkg.price}</span>
                            </div>
                            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.4rem' }}>{checkoutPkg.description}</p>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.25rem' }}>Prasad Delivery Details</h3>
                            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Devotee Name</label>
                                    <input type="text" required value={checkoutName} onChange={e => setCheckoutName(e.target.value)}
                                        placeholder="Enter full name"
                                        style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '1rem' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Phone Number</label>
                                    <input type="text" required value={checkoutPhone} onChange={e => setCheckoutPhone(e.target.value)}
                                        placeholder="Contact number"
                                        style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '1rem' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Full Address</label>
                                    <input type="text" required value={checkoutAddress} onChange={e => setCheckoutAddress(e.target.value)}
                                        placeholder="House No, Street"
                                        style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '1rem' }} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>City</label>
                                        <input type="text" required value={checkoutCity} onChange={e => setCheckoutCity(e.target.value)}
                                            placeholder="City"
                                            style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '1rem' }} />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>State</label>
                                        <input type="text" required value={checkoutState} onChange={e => setCheckoutState(e.target.value)}
                                            placeholder="State"
                                            style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '1rem' }} />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>PIN Code</label>
                                    <input type="text" required value={checkoutPin} onChange={e => setCheckoutPin(e.target.value)}
                                        placeholder="6-digit PIN"
                                        style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '1rem' }} />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderTop: '1px solid #f1f5f9', marginTop: '0.5rem' }}>
                                    <span style={{ fontWeight: 600, color: '#1e293b' }}>Total Amount:</span>
                                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f97316' }}>₹{checkoutPkg.price}</span>
                                </div>

                                <Button type="submit" fullWidth disabled={isSubmitting} style={{ marginTop: '0.5rem' }}>
                                    {isSubmitting ? 'Confirming...' : 'Confirm & Join Puja'}
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </Skeleton>
    );
}
