import {Link} from "react-router-dom";
import {ChefHat, Clock, Flame, Users} from "lucide-react";
import type {SavedRecipeSummary} from "@ai-chef/shared";

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'});

export const RecipePreview = ({recipe}: { recipe: SavedRecipeSummary }) => {
    const {id, title, description, difficulty, servings, prepTimeMinutes, cookTimeMinutes, estimatedNutrition, image, createdAt} = recipe;

    const stats = [
        {icon: <Clock size={14}/>, text: `${prepTimeMinutes + cookTimeMinutes} min`},
        {icon: <Users size={14}/>, text: `${servings}`},
        {icon: <ChefHat size={14}/>, text: difficulty},
    ];

    return (
        <Link
            to={`/recipes/${id}`}
            className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/20 bg-bg-darker/40 no-underline shadow-xl transition duration-200 hover:-translate-y-1 hover:border-text/60"
        >
            <div className="relative aspect-video w-full bg-bg-lighter/40">
                {image ? (
                    <>
                        <img src={image.url} alt={image.alt ?? title} loading="lazy"
                             className="h-full w-full object-cover"/>
                        <span className="absolute bottom-1 right-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white/80">
                            Photo: {image.photographer} / Unsplash
                        </span>
                    </>
                ) : (
                    <div className="flex h-full items-center justify-center text-neutral">
                        <ChefHat size={40}/>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-text group-hover:text-text-lighter">
                    {title}
                </h3>
                <p className="line-clamp-2 text-sm text-slate-300">{description}</p>

                <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-neutral">
                    {stats.map(({icon, text}) => (
                        <li key={text} className="flex items-center gap-1">{icon}{text}</li>
                    ))}
                </ul>
                <p className="flex flex-wrap items-center gap-x-3 text-xs text-neutral">
                    <span className="flex items-center gap-1 font-medium text-text">
                        <Flame size={12}/>~{Math.round(estimatedNutrition.calories)} kcal
                    </span>
                    <span>P {Math.round(estimatedNutrition.proteinG)} g</span>
                    <span>C {Math.round(estimatedNutrition.carbsG)} g</span>
                    <span>F {Math.round(estimatedNutrition.fatG)} g</span>
                </p>
                <span className="text-xs text-neutral/70">Saved {formatDate(createdAt)}</span>
            </div>
        </Link>
    );
};
