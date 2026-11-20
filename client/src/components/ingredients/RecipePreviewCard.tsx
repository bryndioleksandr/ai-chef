import type {KeyboardEvent} from "react";
import {ChefHat, Clock, Flame} from "lucide-react";
import type {RecipePreview, RecipePreviewWithImage} from "@ai-chef/shared";

interface RecipePreviewCardProps {
    preview: RecipePreviewWithImage;
    disabled?: boolean;
    onChoose: (preview: RecipePreview) => void;
}

export const RecipePreviewCard = ({preview, disabled = false, onChoose}: RecipePreviewCardProps) => {
    const {title, description, totalTimeMinutes, difficulty, ingredientsNames, image, estimatedNutrition} = preview;

    const choose = () => {
        if (!disabled) onChoose(preview);
    };
    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            choose();
        }
    };

    return (
        <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            onClick={choose}
            onKeyDown={handleKeyDown}
            className={`flex flex-col gap-3 rounded-xl border border-white/20 bg-bg-darker/40 p-3 shadow-xl transition duration-200 ${
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:-translate-y-0.5 hover:border-text/60'
            }`}
        >
            <div className="flex flex-row gap-3">
                <div className="size-28 shrink-0 overflow-hidden rounded-lg bg-bg-lighter/40 sm:size-36">
                    {image ? (
                        <img src={image.urls.small} alt={image.alt_description ?? title} loading="lazy"
                             className="h-full w-full object-cover"/>
                    ) : (
                        <div className="flex h-full items-center justify-center text-neutral">
                            <ChefHat size={36}/>
                        </div>
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <h3 className="text-base font-semibold leading-snug text-text">{title}</h3>
                    <ul className="flex flex-wrap gap-x-3 text-xs text-neutral">
                        <li className="flex items-center gap-1"><Clock size={12}/>{totalTimeMinutes} min</li>
                        <li className="flex items-center gap-1"><ChefHat size={12}/>{difficulty}</li>
                    </ul>
                    <p className="flex flex-wrap items-center gap-x-3 text-xs text-neutral">
                        <span className="flex items-center gap-1 font-medium text-text">
                            <Flame size={12}/>~{Math.round(estimatedNutrition.calories)} kcal
                        </span>
                        <span>P {Math.round(estimatedNutrition.proteinG)} g</span>
                        <span>C {Math.round(estimatedNutrition.carbsG)} g</span>
                        <span>F {Math.round(estimatedNutrition.fatG)} g</span>
                    </p>
                    <p className="line-clamp-3 text-sm text-slate-300">{description}</p>
                </div>
            </div>

            {ingredientsNames.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {ingredientsNames.map(name => (
                        <span key={name} className="rounded-full border border-neutral px-2 py-0.5 text-xs">{name}</span>
                    ))}
                </div>
            )}
            {image && (
                <span className="text-[10px] text-neutral/70">Photo: {image.user.name} / Unsplash</span>
            )}
        </div>
    );
};
