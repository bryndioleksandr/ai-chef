
import { useState } from 'react';

import { Swiper, SwiperSlide } from 'swiper/react';
import {
    Navigation,
    Pagination,
    Autoplay,
    EffectFade,
} from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

import { Banner, type BannerProps } from './Banner';

const defaultBanners = [
    {
        id: 1,
        label: 'New collection',
        buttonText: 'Explore',
        buttonLink: '/cooking',
        img: '/images/banner.png',
    },
    {
        id: 2,
        label: 'Special offers',
        buttonText: 'View offers',
        buttonLink: '/offers',
        img: '/images/banner2.png',
    },
    {
        id: 3,
        label: 'Our products',
        buttonText: 'Discover',
        buttonLink: '/products',
        img: '/images/banner3.png',
    },
];

export interface BannerData extends BannerProps {
    id: string | number;
}

interface BannerSliderProps {
    banners?: BannerData[];
}

export const BannerSlider = ({
                                 banners = defaultBanners,
                             }: BannerSliderProps) => {
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <Swiper
            modules={[Navigation, Pagination, Autoplay, EffectFade]}
            slidesPerView={1}
            spaceBetween={0}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            speed={900}
            navigation
            pagination={{ clickable: true }}
            loop={banners.length > 1}
            // autoplay={{
            //     delay: 5000,
            //     disableOnInteraction: false,
            //     pauseOnMouseEnter: true,
            // }}
            onSlideChange={(swiper) => {
                setActiveIndex(swiper.realIndex);
            }}
            grabCursor
            className="w-full [--swiper-navigation-color:var(--color-text)] [--swiper-pagination-color:var(--color-text)]"
        >
            {banners.map((banner, index) => (
                <SwiperSlide key={banner.id}>
                    <Banner
                        {...banner}
                        isActive={activeIndex === index}
                    />
                </SwiperSlide>
            ))}
        </Swiper>
    );
};
