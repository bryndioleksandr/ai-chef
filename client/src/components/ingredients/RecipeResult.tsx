import type {RecipeResponse} from "@ai-chef/shared";
import type {DeepPartial} from "@ai-chef/shared";
import {Skeleton} from "../Skeleton.tsx";

type PartialRecipe = DeepPartial<RecipeResponse>;

interface RecipeResultProps {
    recipe: PartialRecipe;
    isStreaming: boolean;
}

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

export const RecipeResult = ({recipe, isStreaming}: RecipeResultProps) => {
    const {
        title, description, servings, prepTimeMinutes, cookTimeMinutes,
        difficulty, ingredients, steps, nutritionMacrosTotal, safety,
    } = recipe;

    const placeholder = (className: string) => (isStreaming ? <Skeleton className={className}/> : null);

    const meta = [
        {label: 'Servings', value: servings},
        {label: 'Prep', value: prepTimeMinutes !== undefined ? `${prepTimeMinutes} min` : undefined},
        {label: 'Cook', value: cookTimeMinutes !== undefined ? `${cookTimeMinutes} min` : undefined},
        {label: 'Difficulty', value: difficulty},
    ];

    const macros = nutritionMacrosTotal && !isStreaming
        ? [
            {label: 'Calories', value: nutritionMacrosTotal.calories, unit: 'kcal'},
            {label: 'Protein', value: nutritionMacrosTotal.proteinG, unit: 'g'},
            {label: 'Carbs', value: nutritionMacrosTotal.carbsG, unit: 'g'},
            {label: 'Fat', value: nutritionMacrosTotal.fatG, unit: 'g'},
            {label: 'Fiber', value: nutritionMacrosTotal.fiberG, unit: 'g'},
        ].filter(m => m.value !== undefined)
        : null;

    return (
        <div className="flex flex-col gap-6" aria-busy={isStreaming}>
            <section className="flex flex-col gap-2">
                {title ? <h2 className="text-2xl font-semibold">{title}</h2> : placeholder('h-8 w-2/3')}
                {description ? <p>{description}</p> : placeholder('h-4 w-full')}
            </section>

            <section className="flex flex-wrap gap-4">
                {meta.map(({label, value}) =>
                    value !== undefined ? (
                        <div key={label} className="flex flex-col">
                            <span className="text-xs uppercase text-neutral-500">{label}</span>
                            <span className="font-medium">{value}</span>
                        </div>
                    ) : (
                        isStreaming && <Skeleton key={label} className="h-10 w-20"/>
                    ),
                )}
            </section>

            <section className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold">Ingredients</h3>
                {ingredients?.length ? (
                    <ul className="flex flex-col gap-1">
                        {ingredients.map((ingredient, i) => (
                            <li key={i} className="flex justify-between gap-4">
                                <span>{ingredient.name}</span>
                                <span className="text-neutral-500">{formatQuantity(ingredient.quantity)}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    placeholder('h-24 w-full')
                )}
            </section>

            <section className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold">Steps</h3>
                {steps?.length ? (
                    <ol className="flex flex-col gap-2">
                        {steps.map((step, i) => (
                            <li key={i} className="flex gap-3">
                                <span className="font-semibold">{step.order ?? i + 1}.</span>
                                <span>
                                    {step.instruction}
                                    {step.durationMinutes !== undefined && (
                                        <span className="text-neutral-500"> ({step.durationMinutes} min)</span>
                                    )}
                                </span>
                            </li>
                        ))}
                    </ol>
                ) : (
                    placeholder('h-32 w-full')
                )}
            </section>

            <section className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold">Nutrition (whole recipe)</h3>
                {macros ? (
                    <>
                        <div className="flex flex-wrap gap-4">
                            {macros.map(({label, value, unit}) => (
                                <div key={label} className="flex flex-col">
                                    <span className="text-xs uppercase text-neutral-500">{label}</span>
                                    <span className="font-medium">{value} {unit}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-neutral-500">
                            Estimates only, not medical advice.
                        </p>
                    </>
                ) : (
                    placeholder('h-12 w-full')
                )}
            </section>

            {safety && !isStreaming && (
                <p className="text-sm text-neutral-600">{safety}</p>
            )}
        </div>
    );
};
