import {useState} from "react";
import {Swiper, SwiperSlide} from "swiper/react";
import type {Swiper as SwiperType} from "swiper";
import {ChevronLeft, ChevronRight} from "lucide-react";
import type {RecipePreview, RecipePreviewWithImage} from "@ai-chef/shared";
import "swiper/css";
import {RecipePreviewCard} from "./RecipePreviewCard.tsx";

interface RecipePreviewSliderProps {
    previews: RecipePreviewWithImage[];
    disabled?: boolean;
    onChoose: (preview: RecipePreview) => void;
}

const arrowClass =
    "absolute top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-bg-darker/80 p-1.5 text-text shadow-xl enabled:hover:border-text/60 disabled:opacity-30";

export const RecipePreviewSlider = ({previews, disabled = false, onChoose}: RecipePreviewSliderProps) => {
    const [swiper, setSwiper] = useState<SwiperType | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row items-center justify-between">
                <div className="flex flex-col">
                    <span>Pick a dish to cook</span>
                    <span className="text-xs text-neutral">Nutrition is a rough estimate for the whole recipe</span>
                </div>
                <span aria-live="polite" className="rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                    {activeIndex + 1} / {previews.length}
                </span>
            </div>

            <div className="relative px-10">
                <button type="button" aria-label="Previous recipe" className={`${arrowClass} left-0`}
                        disabled={activeIndex === 0} onClick={() => swiper?.slidePrev()}>
                    <ChevronLeft size={20}/>
                </button>

                <Swiper
                    slidesPerView={1}
                    spaceBetween={16}
                    autoHeight
                    grabCursor
                    onSwiper={setSwiper}
                    onSlideChange={(s) => setActiveIndex(s.activeIndex)}
                    className="w-full"
                >
                    {previews.map(preview => (
                        <SwiperSlide key={preview.title}>
                            <RecipePreviewCard preview={preview} disabled={disabled} onChoose={onChoose}/>
                        </SwiperSlide>
                    ))}
                </Swiper>

                <button type="button" aria-label="Next recipe" className={`${arrowClass} right-0`}
                        disabled={activeIndex === previews.length - 1} onClick={() => swiper?.slideNext()}>
                    <ChevronRight size={20}/>
                </button>
            </div>
        </div>
    );
};
