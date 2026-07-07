'use client';

import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { getHeroSlidesAction } from '@/actions/hero';
import { HeroSlide } from '@/lib/db';
import { Button } from '../ui/Button';
import Link from 'next/link';
import styles from './Hero.module.css';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export function Hero() {
    const [slides, setSlides] = useState<HeroSlide[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getHeroSlidesAction().then(data => {
            setSlides(data);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className={styles.loader}>Loading...</div>;

    const displaySlides = slides.length > 0 ? slides : [{
        id: 'default',
        imageUrl: '/images/hero-default.jpg',
        heading: 'Connect with the Divine, Book Your Puja Today.',
        subheading: 'Experience authentic vedic rituals performed by experienced pandits in the comfort of your home or online.',
        buttonText: 'Book a Puja',
        buttonLink: '/#pujas',
        order: 0
    }];

    return (
        <section className={styles.heroWrapper}>
            <Swiper
                spaceBetween={0}
                centeredSlides={true}
                autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                }}
                pagination={{
                    clickable: true,
                }}
                navigation={true}
                modules={[Autoplay, Pagination, Navigation]}
                className={styles.mySwiper}
            >
                {displaySlides.map((slide) => (
                    <SwiperSlide key={slide.id}>
                        <div 
                            className={styles.slide} 
                            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.3)), url(${slide.imageUrl})` }}
                        >
                            <div className={styles.content}>
                                <h1 className={styles.title}>{slide.heading}</h1>
                                <p className={styles.subtitle}>{slide.subheading}</p>
                                <div className={styles.actions}>
                                    <Link href={slide.buttonLink}>
                                        <Button size="lg">{slide.buttonText}</Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
}
