'use client';

import { useState, useEffect, useRef } from 'react';
import { getHeroSlidesAction, addHeroSlideAction, updateHeroSlideAction, deleteHeroSlideAction } from '@/actions/hero';
import { uploadImageAction } from '@/actions/upload';
import { HeroSlide } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function HeroAdminPage() {
    const [slides, setSlides] = useState<HeroSlide[]>([]);
    const [loading, setLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<Omit<HeroSlide, 'id' | 'order'>>({
        heading: '',
        subheading: '',
        imageUrl: '',
        buttonText: '',
        buttonLink: ''
    });

    useEffect(() => {
        getHeroSlidesAction().then(data => {
            setSlides(data);
            setLoading(false);
        });
    }, []);

    const handleOpenModal = (slide?: HeroSlide) => {
        if (slide) {
            setEditingSlide(slide);
            setFormData({
                heading: slide.heading,
                subheading: slide.subheading,
                imageUrl: slide.imageUrl,
                buttonText: slide.buttonText,
                buttonLink: slide.buttonLink
            });
        } else {
            setEditingSlide(null);
            setFormData({
                heading: '',
                subheading: '',
                imageUrl: '',
                buttonText: 'Book Now',
                buttonLink: '/#pujas'
            });
        }
        setIsModalOpen(true);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const uploadData = new FormData();
            uploadData.append('file', file);
            const url = await uploadImageAction(uploadData);
            setFormData(prev => ({ ...prev, imageUrl: url }));
        } catch (error) {
            alert('Upload failed');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsExporting(true);

        try {
            if (editingSlide) {
                await updateHeroSlideAction(editingSlide.id, formData);
            } else {
                await addHeroSlideAction({ ...formData, order: slides.length });
            }
            const updated = await getHeroSlidesAction();
            setSlides(updated);
            setIsModalOpen(false);
        } catch (error) {
            alert('Failed to save slide');
        } finally {
            setIsExporting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this slide?')) return;
        await deleteHeroSlideAction(id);
        setSlides(slides.filter(s => s.id !== id));
    };

    if (loading) return <div className={styles.container}>Loading slices...</div>;

    return (
        <div className={styles.container}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className={styles.title}>Hero Slider Management</h1>
                <Button onClick={() => handleOpenModal()}>Add New Slide</Button>
            </div>

            <div className={styles.grid}>
                {slides.map(slide => (
                    <div key={slide.id} className={styles.slideCard}>
                        <img src={slide.imageUrl} alt={slide.heading} className={styles.slideImage} />
                        <div className={styles.slideInfo}>
                            <h3 className={styles.slideHeading}>{slide.heading}</h3>
                            <p className={styles.slideText}>{slide.subheading}</p>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Button: {slide.buttonText} ({slide.buttonLink})</div>
                        </div>
                        <div className={styles.actions}>
                            <Button size="sm" variant="outline" onClick={() => handleOpenModal(slide)}>Edit</Button>
                            <Button size="sm" variant="outline" style={{ color: '#dc2626' }} onClick={() => handleDelete(slide.id)}>Delete</Button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{editingSlide ? 'Edit Slide' : 'Add New Slide'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Heading</label>
                                <input 
                                    className={styles.input} 
                                    value={formData.heading} 
                                    onChange={e => setFormData({...formData, heading: e.target.value})}
                                    placeholder="e.g. Connect with the Divine"
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Subheading Text</label>
                                <textarea 
                                    className={styles.textarea} 
                                    value={formData.subheading} 
                                    onChange={e => setFormData({...formData, subheading: e.target.value})}
                                    placeholder="e.g. Experience authentic vedic rituals..."
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Background Image</label>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input 
                                        className={styles.input} 
                                        value={formData.imageUrl} 
                                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                                        placeholder="/uploads/my-image.jpg"
                                        required
                                    />
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        style={{ display: 'none' }} 
                                        onChange={handleImageUpload}
                                        accept="image/*"
                                    />
                                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                                        {isUploading ? '...' : 'Upload'}
                                    </Button>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Button Text</label>
                                    <input 
                                        className={styles.input} 
                                        value={formData.buttonText} 
                                        onChange={e => setFormData({...formData, buttonText: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Button Link</label>
                                    <input 
                                        className={styles.input} 
                                        value={formData.buttonLink} 
                                        onChange={e => setFormData({...formData, buttonLink: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={isExporting}>{isExporting ? 'Saving...' : 'Save Slide'}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
