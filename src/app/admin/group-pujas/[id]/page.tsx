'use client';

import { useState, useEffect, use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { getGroupPujaByIdAction, updateGroupPujaAction } from '@/actions/groupPujas';
import { uploadImageAction } from '@/actions/upload';
import { GroupPujaEvent } from '@/lib/db';
import styles from '../form.module.css';

export default function EditGroupPujaPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [formData, setFormData] = useState<Omit<GroupPujaEvent, 'id'>>({
        title: '',
        description: '',
        imageUrl: '',
        scheduledTime: '',
        status: 'Upcoming',
        packages: [],
        videoUrl: '',
        benefits: [],
        process: [],
        faqs: [] as { id: string; question: string; answer: string }[],
        subtitle: '',
        location: '',
        badgeText: '',
        templeInfo: {
            name: '',
            description: '',
            imageUrl: ''
        },
        participantCount: '3,00,000+'
    });

    const addBenefit = () => {
        setFormData({
            ...formData,
            benefits: [...(formData.benefits || []), { title: '', description: '', icon: 'Heart' }]
        });
    };

    const updateBenefit = (index: number, field: string, value: string) => {
        const newBenefits = [...(formData.benefits || [])];
        newBenefits[index] = { ...newBenefits[index], [field]: value };
        setFormData({ ...formData, benefits: newBenefits });
    };

    const removeBenefit = (index: number) => {
        setFormData({
            ...formData,
            benefits: (formData.benefits || []).filter((_, i) => i !== index)
        });
    };

    const addProcess = () => {
        setFormData({
            ...formData,
            process: [...(formData.process || []), { title: '', description: '' }]
        });
    };

    const updateProcess = (index: number, field: string, value: string) => {
        const newProcess = [...(formData.process || [])];
        newProcess[index] = { ...newProcess[index], [field]: value };
        setFormData({ ...formData, process: newProcess });
    };

    const removeProcess = (index: number) => {
        setFormData({
            ...formData,
            process: (formData.process || []).filter((_, i) => i !== index)
        });
    };

    const addFaq = () => {
        setFormData({
            ...formData,
            faqs: [...(formData.faqs || []), { id: Date.now().toString(), question: '', answer: '' }]
        });
    };

    const removeFaq = (id: string) => {
        setFormData({
            ...formData,
            faqs: (formData.faqs || []).filter(f => f.id !== id)
        });
    };

    const updateFaq = (id: string, field: 'question' | 'answer', value: string) => {
        setFormData({
            ...formData,
            faqs: (formData.faqs || []).map(f => f.id === id ? { ...f, [field]: value } : f)
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const uploadData = new FormData();
            uploadData.append('file', file);
            const url = await uploadImageAction(uploadData);
            setFormData({ ...formData, imageUrl: url });
        } catch (error) {
            alert('Upload failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
        } finally {
            setIsUploading(false);
        }
    };

    useEffect(() => {
        getGroupPujaByIdAction(id).then(data => {
            if (data) {
                // Handle migration from string to structured array
                const benefitsArray = Array.isArray(data.benefits) 
                    ? data.benefits 
                    : (data.benefits ? [{ title: 'Overview', description: data.benefits, icon: 'Heart' }] : []);
                
                const processArray = Array.isArray(data.process)
                    ? data.process
                    : (data.process ? [{ title: 'Process', description: data.process }] : []);

                setFormData({
                    title: data.title,
                    description: data.description,
                    imageUrl: data.imageUrl,
                    scheduledTime: new Date(data.scheduledTime).toISOString().slice(0, 16),
                    status: data.status,
                    packages: data.packages,
                    videoUrl: data.videoUrl || '',
                    benefits: benefitsArray,
                    process: processArray,
                    faqs: data.faqs || [],
                    subtitle: data.subtitle || '',
                    location: data.location || '',
                    badgeText: data.badgeText || '',
                    templeInfo: data.templeInfo || { name: '', description: '', imageUrl: '' },
                    participantCount: data.participantCount || '3,00,000+'
                });
            }
            setLoading(false);
        });
    }, [id]);

    const MAX_PACKAGES = 5;

    const updatePackage = (index: number, field: string, value: string | number) => {
        const newPackages = [...formData.packages];
        newPackages[index] = { ...newPackages[index], [field]: value };
        setFormData({ ...formData, packages: newPackages });
    };

    const addPackage = () => {
        if (formData.packages.length >= MAX_PACKAGES) return;
        setFormData({
            ...formData,
            packages: [...formData.packages, { price: 0, name: '', description: '', imageUrl: '', bestValue: false }]
        });
    };

    const removePackage = (index: number) => {
        if (formData.packages.length <= 1) return;
        setFormData({
            ...formData,
            packages: formData.packages.filter((_, i) => i !== index)
        });
    };

    const setBestValue = (index: number) => {
        setFormData({
            ...formData,
            packages: formData.packages.map((pkg, i) => ({
                ...pkg,
                bestValue: i === index
            }))
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const success = await updateGroupPujaAction(id, {
                ...formData,
                scheduledTime: new Date(formData.scheduledTime).toISOString()
            });

            if (success) {
                router.push('/admin/group-pujas');
            } else {
                alert('Failed to update event');
            }
        } catch (error) {
            console.error('Update error:', error);
            alert('An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className={styles.container}>Loading event details...</div>;

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Edit Group Puja</h1>
            
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.formGrid} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem' }}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Puja Title</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            required
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Status</label>
                        <select 
                            className={styles.select}
                            value={formData.status}
                            onChange={e => setFormData({...formData, status: e.target.value as any})}
                        >
                            <option value="Upcoming">Upcoming</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                {formData.status === 'Completed' && (
                    <div className={styles.formGroup} style={{ background: '#fff7ed', padding: '1.5rem', borderRadius: '16px', border: '1px solid #ffedd5' }}>
                        <label className={styles.label} style={{ color: '#c2410c' }}>Video URL (Recording)</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.videoUrl}
                            style={{ borderColor: '#fed7aa', marginTop: '0.5rem' }}
                            onChange={e => setFormData({...formData, videoUrl: e.target.value})}
                            placeholder="e.g. https://youtube.com/..."
                        />
                        <p style={{ fontSize: '0.8rem', color: '#9a3412', marginTop: '0.5rem', fontWeight: 500 }}>📹 Provide the link to the recorded puja video for devotees.</p>
                    </div>
                )}

                <div className={styles.formGroup}>
                    <label className={styles.label}>Description</label>
                    <textarea 
                        className={styles.textarea}
                        required
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                </div>

                <div className={styles.formGrid} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', minWidth: 0, overflow: 'hidden' }}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Badge Text (e.g. Sunday Special)</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.badgeText}
                            onChange={e => setFormData({...formData, badgeText: e.target.value})}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Participant Count Display</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.participantCount}
                            onChange={e => setFormData({...formData, participantCount: e.target.value})}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Location</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.location}
                            onChange={e => setFormData({...formData, location: e.target.value})}
                        />
                    </div>
                </div>

                <div className={styles.sectionDivider}>Temple / Mandir Information</div>
                <div className={styles.formGroup}>
                    <label className={styles.label}>Temple Name</label>
                    <input 
                        type="text" 
                        className={styles.input}
                        value={formData.templeInfo?.name}
                        onChange={e => setFormData({...formData, templeInfo: { ...formData.templeInfo!, name: e.target.value }})}
                    />
                </div>
                <div className={styles.formGrid} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', minWidth: 0, overflow: 'hidden' }}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Temple Image URL</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.templeInfo?.imageUrl}
                            onChange={e => setFormData({...formData, templeInfo: { ...formData.templeInfo!, imageUrl: e.target.value }})}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Temple Short Description</label>
                        <textarea 
                            className={styles.textarea}
                            value={formData.templeInfo?.description}
                            onChange={e => setFormData({...formData, templeInfo: { ...formData.templeInfo!, description: e.target.value }})}
                        />
                    </div>
                </div>

                <div className={styles.sectionDivider}>Detailed Content (Tabs)</div>
                
                <div className={styles.formGroup}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <label className={styles.label}>Puja Benefits (Structured)</label>
                        <Button type="button" variant="outline" size="sm" onClick={addBenefit}>+ Add Benefit</Button>
                    </div>
                    <div className={styles.builderList} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', minWidth: 0, overflow: 'hidden' }}>
                        {(formData.benefits || []).map((benefit, idx) => (
                            <div key={idx} style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px', background: '#f8fafc' }}>
                                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <input 
                                        type="text"
                                        className={styles.input}
                                        style={{ flex: 1 }}
                                        placeholder="Title (e.g. Health)"
                                        value={benefit.title}
                                        onChange={e => updateBenefit(idx, 'title', e.target.value)}
                                    />
                                    <select 
                                        className={styles.input}
                                        style={{ width: '100px' }}
                                        value={benefit.icon}
                                        onChange={e => updateBenefit(idx, 'icon', e.target.value)}
                                    >
                                        <option value="Heart">Heart</option>
                                        <option value="Sun">Sun</option>
                                        <option value="Power">Power</option>
                                        <option value="Shield">Shield</option>
                                        <option value="Coins">Coins</option>
                                    </select>
                                    <Button type="button" variant="ghost" onClick={() => removeBenefit(idx)}>×</Button>
                                </div>
                                <textarea 
                                    className={styles.textarea}
                                    style={{ minHeight: '60px', fontSize: '0.85rem' }}
                                    placeholder="Explain this benefit..."
                                    value={benefit.description}
                                    onChange={e => updateBenefit(idx, 'description', e.target.value)}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.formGroup} style={{ marginTop: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <label className={styles.label}>Puja Process / Vidhi Steps</label>
                        <Button type="button" variant="outline" size="sm" onClick={addProcess}>+ Add Step</Button>
                    </div>
                    {(formData.process || []).map((step, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', alignItems: 'flex-start' }}>
                            <div style={{ background: '#f97316', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>{idx + 1}</div>
                            <div style={{ flex: 1 }}>
                                <input 
                                    type="text"
                                    className={styles.input}
                                    style={{ marginBottom: '0.5rem' }}
                                    placeholder="Step Title (e.g. Sankalp)"
                                    value={step.title}
                                    onChange={e => updateProcess(idx, 'title', e.target.value)}
                                />
                                <textarea 
                                    className={styles.textarea}
                                    style={{ minHeight: '60px' }}
                                    placeholder="Description of what happens in this step..."
                                    value={step.description}
                                    onChange={e => updateProcess(idx, 'description', e.target.value)}
                                />
                            </div>
                            <Button type="button" variant="ghost" onClick={() => removeProcess(idx)}>Remove</Button>
                        </div>
                    ))}
                </div>

                <div className={styles.formGroup}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <label className={styles.label}>Frequently Asked Questions (FAQs)</label>
                        <Button type="button" variant="outline" size="sm" onClick={addFaq}>+ Add FAQ</Button>
                    </div>
                    <div className={styles.faqList}>
                        {(formData.faqs || []).map((faq) => (
                            <div key={faq.id} className={styles.faqItem} style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
                                    <input 
                                        type="text"
                                        className={styles.input}
                                        placeholder="Question"
                                        value={faq.question}
                                        onChange={e => updateFaq(faq.id, 'question', e.target.value)}
                                    />
                                    <Button type="button" variant="ghost" onClick={() => removeFaq(faq.id)}>Remove</Button>
                                </div>
                                <textarea 
                                    className={styles.textarea}
                                    placeholder="Answer"
                                    style={{ minHeight: '80px' }}
                                    value={faq.answer}
                                    onChange={e => updateFaq(faq.id, 'answer', e.target.value)}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.formGrid} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', minWidth: 0, overflow: 'hidden' }}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Image URL</label>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <input 
                                type="text" 
                                className={styles.input}
                                required
                                value={formData.imageUrl}
                                onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                                placeholder="/images/example.jpg"
                            />
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <Button 
                                type="button" 
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                style={{ whiteSpace: 'nowrap' }}
                            >
                                {isUploading ? '...' : 'Upload'}
                            </Button>
                        </div>
                        <p style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.4rem' }}>Tip: You can use a URL or upload a file.</p>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Scheduled Date & Time</label>
                        <input 
                            type="datetime-local" 
                            className={styles.input}
                            required
                            value={formData.scheduledTime}
                            onChange={e => setFormData({...formData, scheduledTime: e.target.value})}
                        />
                    </div>
                </div>

                <div className={styles.formGrid} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem', minWidth: 0, overflow: 'hidden' }}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Subtitle (Featured Text)</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.subtitle}
                            onChange={e => setFormData({...formData, subtitle: e.target.value})}
                            placeholder="e.g. SURYA PUJA FOR AUTHORITY..."
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Location / Mandir</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.location}
                            onChange={e => setFormData({...formData, location: e.target.value})}
                            placeholder="e.g. Dev Surya Mandir, Aurangabad"
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Badge Text (e.g. Sunday Special)</label>
                        <input 
                            type="text" 
                            className={styles.input}
                            value={formData.badgeText}
                            onChange={e => setFormData({...formData, badgeText: e.target.value})}
                            placeholder="e.g. Sunday Special"
                        />
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <label className={styles.label} style={{ margin: 0 }}>Participation Packages</label>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addPackage}
                            disabled={formData.packages.length >= MAX_PACKAGES}
                        >
                            + Add Package
                        </Button>
                    </div>
                    {formData.packages.length === 0 && (
                        <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No packages yet. Click &quot;+ Add Package&quot; to create one.</p>
                    )}
                    <div className={styles.packageGrid}>
                        {formData.packages.map((pkg, idx) => (
                            <div key={idx} className={styles.packageItem} style={{ position: 'relative' }}>
                                {formData.packages.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => removePackage(idx)}
                                        style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', color: '#ef4444', fontSize: '1.2rem', lineHeight: 1, padding: '0.25rem 0.5rem', minWidth: 'auto', zIndex: 1 }}
                                    >
                                        ×
                                    </Button>
                                )}
                                <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                                    <label className={styles.label} style={{ fontSize: '0.75rem' }}>Package Name</label>
                                    <input 
                                        type="text"
                                        className={styles.input}
                                        value={pkg.name}
                                        onChange={e => updatePackage(idx, 'name', e.target.value)}
                                    />
                                </div>
                                <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                                    <label className={styles.label} style={{ fontSize: '0.75rem' }}>Package Image URL (Optional)</label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <input 
                                            type="text"
                                            className={styles.input}
                                            value={pkg.imageUrl || ''}
                                            onChange={e => updatePackage(idx, 'imageUrl', e.target.value)}
                                            placeholder="Image URL"
                                        />
                                        <input 
                                            type="file"
                                            accept="image/*"
                                            id={`pkg-edit-img-${idx}`}
                                            style={{ display: 'none' }}
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                try {
                                                    const uploadData = new FormData();
                                                    uploadData.append('file', file);
                                                    const url = await uploadImageAction(uploadData);
                                                    updatePackage(idx, 'imageUrl', url);
                                                } catch(error) {
                                                    alert('Upload failed');
                                                }
                                            }}
                                        />
                                        <Button type="button" variant="outline" onClick={() => document.getElementById(`pkg-edit-img-${idx}`)?.click()}>
                                            Upload
                                        </Button>
                                    </div>
                                </div>
                                <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                                    <label className={styles.label} style={{ fontSize: '0.75rem' }}>Price (₹)</label>
                                    <input 
                                        type="number"
                                        className={styles.input}
                                        value={pkg.price}
                                        onChange={e => updatePackage(idx, 'price', Number(e.target.value))}
                                    />
                                </div>
                                <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: pkg.bestValue ? '#ca8a04' : '#94a3b8' }}>
                                        <input
                                            type="radio"
                                            name="bestValue"
                                            checked={!!pkg.bestValue}
                                            onChange={() => setBestValue(idx)}
                                            style={{ accentColor: '#ca8a04' }}
                                        />
                                        Mark as Best Value
                                    </label>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label} style={{ fontSize: '0.75rem' }}>Features/Description</label>
                                    <textarea 
                                        className={styles.textarea}
                                        style={{ minHeight: '80px', fontSize: '0.85rem' }}
                                        value={pkg.description}
                                        onChange={e => updatePackage(idx, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.75rem' }}>
                        {formData.packages.length} of {MAX_PACKAGES} packages
                    </p>
                </div>

                <div className={styles.actions}>
                    <Button type="submit" disabled={isSubmitting} size="lg">
                        {isSubmitting ? 'Saving Changes...' : 'Update Group Puja'}
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => router.back()}>
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
}
