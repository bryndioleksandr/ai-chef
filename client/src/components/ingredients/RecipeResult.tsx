import {type ReactNode, useState} from "react";
import {ChefHat, Clock, Flame, Info, Users} from "lucide-react";
import type {DeepPartial, Nutritions, RecipeResponse, UnsplashImageResponse} from "@ai-chef/shared";
import {Skeleton} from "../Skeleton.tsx";
import {capitalize} from "./preferenceOptions.ts";
import {NutritionsShow, type NutritionSwitcher} from "./NutritionsShow.tsx";

type PartialRecipe = DeepPartial<RecipeResponse>;

interface RecipeResultProps {
    recipe: PartialRecipe;
    image: UnsplashImageResponse | null;
    isStreaming: boolean;
}

const UTM = '?utm_source=ai-chef&utm_medium=referral';

const formatQuantity = (quantity: NonNullable<PartialRecipe['ingredients']>[number]['quantity']): string => {
    if (!quantity) return '';
    switch (quantity.type) {
        case 'exact':
            return [quantity.amount, quantity.unit].filter(v => v !== undefined).join(' ');
        case 'plenty':
            return 'plenty';
        case 'to_taste':
            return 'to taste';
        default:
            return '';
    }
};

const NUTRITION_TITLES: Record<NutritionSwitcher, string> = {total: 'whole recipe', serving: 'per serving', '100g': 'per 100 g'};

type PartialNutrition = DeepPartial<Nutritions>;

const toDisplayNutrition = (
    total: PartialNutrition,
    servings: number,
    totalWeightG: number | undefined,
    mode: NutritionSwitcher,
): PartialNutrition => {
    if (mode === 'total') return total;

    const factor = mode === 'serving' ? 1 / servings : totalWeightG ? 100 / totalWeightG : null;
    if (factor === null) return total;

    const scale = (v?: number) => (v === undefined ? undefined : Math.round(v * factor * 10) / 10);
    return {
        calories: scale(total.calories),
        proteinG: scale(total.proteinG),
        carbsG: scale(total.carbsG),
        fatG: scale(total.fatG),
        fiberG: scale(total.fiberG),
    };
};

const SectionTitle = ({children}: { children: ReactNode }) => (
    <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral">{children}</h3>
);
export const RecipeResult = ({recipe, image, isStreaming}: RecipeResultProps) => {
    const [nutritionMode, setNutritionMode] = useState<NutritionSwitcher>('total');
    if (!isStreaming && Object.keys(recipe).length === 0) return null;

    const {
        title, description, servings, prepTimeMinutes, cookTimeMinutes,
        difficulty, ingredients, steps, nutritionMacrosTotal, totalWeightG, safety,
    } = recipe;

    const placeholder = (className: string) => (isStreaming ? <Skeleton className={className}/> : null);

    const meta = [
        {label: 'Servings', icon: <Users size={16}/>, value: servings},
        {
            label: 'Prep',
            icon: <Clock size={16}/>,
            value: prepTimeMinutes !== undefined ? `${prepTimeMinutes} min` : undefined
        },
        {
            label: 'Cook',
            icon: <Flame size={16}/>,
            value: cookTimeMinutes !== undefined ? `${cookTimeMinutes} min` : undefined
        },
        {label: 'Difficulty', icon: <ChefHat size={16}/>, value: difficulty},
    ];

    const nutrition = nutritionMacrosTotal && servings
        ? toDisplayNutrition(nutritionMacrosTotal, servings, totalWeightG, nutritionMode)
        : null;

    const macros = nutrition && !isStreaming
        ? [
            {label: 'Protein', value: nutrition.proteinG},
            {label: 'Carbs', value: nutrition.carbsG},
            {label: 'Fat', value: nutrition.fatG},
            {label: 'Fiber', value: nutrition.fiberG},
        ].filter(m => m.value !== undefined)
        : null;

    return (
        <article
            aria-busy={isStreaming}
            className="m-3 flex w-full flex-col gap-8 rounded-xl border border-white/20 bg-bg-darker/40 p-5 shadow-xl sm:p-8"
        >
            {image ? (
                <figure className="flex flex-col gap-2">
                    <img
                        src={image.urls.regular}
                        alt={image.alt_description ?? title ?? 'Photo of the dish'}
                        className="aspect-video w-full rounded-lg object-cover"
                    />
                    <figcaption className="text-xs text-neutral">
                        Photo by{' '}
                        <a href={`${image.user.links.html}${UTM}`} target="_blank" rel="noreferrer"
                           className="underline hover:text-text">{image.user.name}</a>
                        {' '}on{' '}
                        <a href={`https://unsplash.com/${UTM}`} target="_blank" rel="noreferrer"
                           className="underline hover:text-text">Unsplash</a>
                    </figcaption>
                </figure>
            ) : (
                isStreaming && <Skeleton className="aspect-video w-full"/>
            )}

            <header className="flex flex-col gap-3">
                {title
                    ? <h2 className="text-3xl font-bold leading-tight text-text">{title}</h2>
                    : placeholder('h-9 w-2/3')}
                {description
                    ? <p className="leading-relaxed text-slate-300">{description}</p>
                    : isStreaming && (
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-full"/>
                        <Skeleton className="h-4 w-4/5"/>
                    </div>
                )}
            </header>

            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {meta.map(({label, icon, value}) =>
                    value !== undefined ? (
                        <div key={label}
                             className="flex flex-col gap-1 rounded-lg border border-white/10 bg-bg/60 px-3 py-2">
                            <span className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-neutral">
                                {icon}{label}
                            </span>
                            <span className="font-semibold text-slate-100">{value}</span>
                        </div>
                    ) : (
                        isStreaming && <Skeleton key={label} className="h-14 w-full"/>
                    ),
                )}
            </section>

            <section className="flex flex-col gap-3">
                <SectionTitle>Ingredients</SectionTitle>
                {ingredients?.length ? (
                    <ul className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                        {ingredients.map((ingredient, i) => (
                            <li key={i}
                                className="flex items-baseline justify-between gap-4 border-b border-white/10 py-2">
                                <span className="text-slate-100">{capitalize(ingredient.name ?? '')}</span>
                                <span className="shrink-0 text-sm tabular-nums text-neutral">
                                    {formatQuantity(ingredient.quantity)}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    isStreaming && (
                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-6 w-full"/>
                            <Skeleton className="h-6 w-full"/>
                            <Skeleton className="h-6 w-full"/>
                        </div>
                    )
                )}
            </section>

            <section className="flex flex-col gap-3">
                <SectionTitle>Steps</SectionTitle>
                {steps?.length ? (
                    <ol className="flex flex-col gap-4">
                        {steps.map((step, i) => (
                            <li key={i} className="flex gap-4">
                                <span
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-text/60 bg-text/10 text-sm font-semibold text-text">
                                    {step.order ?? i + 1}
                                </span>
                                <div className="flex flex-col gap-1 pt-0.5">
                                    <p className="leading-relaxed text-slate-200">{step.instruction}</p>
                                    {step.durationMinutes !== undefined && (
                                        <span className="flex items-center gap-1 text-xs text-neutral">
                                            <Clock size={12}/>{step.durationMinutes} min
                                        </span>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                ) : (
                    isStreaming && (
                        <div className="flex flex-col gap-3">
                            <Skeleton className="h-12 w-full"/>
                            <Skeleton className="h-12 w-full"/>
                            <Skeleton className="h-12 w-full"/>
                        </div>
                    )
                )}
            </section>

            <section className="flex flex-col gap-3">
                <div className="flex justify-between items-end">
                    <SectionTitle>Nutrition ({NUTRITION_TITLES[nutritionMode]})</SectionTitle>
                    {recipe && <NutritionsShow value={nutritionMode} onChange={setNutritionMode} has100g={totalWeightG !== undefined}/>}
                </div>
                {macros && nutrition ? (
                    <>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                            <div
                                className="col-span-2 flex flex-col gap-1 rounded-lg border border-text/40 bg-text/10 px-3 py-2 sm:col-span-1">
                                <span className="text-xs uppercase tracking-wide text-neutral">Calories</span>
                                <span className="text-lg font-bold text-text">
                                    {nutrition.calories} <span
                                    className="text-sm font-medium">kcal</span>
                                </span>
                            </div>
                            {macros.map(({label, value}) => (
                                <div key={label}
                                     className="flex flex-col gap-1 rounded-lg border border-white/10 bg-bg/60 px-3 py-2">
                                    <span className="text-xs uppercase tracking-wide text-neutral">{label}</span>
                                    <span className="text-lg font-semibold text-slate-100">{value} g</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-neutral">Estimates only, not medical advice.</p>
                    </>
                ) : (
                    isStreaming && <Skeleton className="h-16 w-full"/>
                )}
            </section>

            {safety && !isStreaming && (
                <aside className="flex gap-3 rounded-lg border border-white/10 bg-bg/60 p-4 text-sm text-slate-400">
                    <Info size={18} className="mt-0.5 shrink-0 text-neutral"/>
                    <p className="leading-relaxed">{safety}</p>
                </aside>
            )}
        </article>
    );
};
