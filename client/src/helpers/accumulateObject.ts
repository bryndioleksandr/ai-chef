import {type DeepPartial, type Nutritions, RANGE_KEYS} from "@ai-chef/shared";
import type {
    AccumulatedFilterOptions,
    Ambition,
    CookingDifficulty,
    Cuisine,
    Diet,
    FilterOptions,
    MealType,
    RangeKey,
} from "@ai-chef/shared";
import type {NutritionSwitcher} from "../components/ingredients/NutritionsShow.tsx";

type Range = {min: number; max: number};

const extendRange = (range: Range | null, value: number): Range =>
    range
        ? {min: Math.min(range.min, value), max: Math.max(range.max, value)}
        : {min: value, max: value};

const createInitialFilters = () => ({
    diets: new Set<Exclude<Diet, 'none'>>(),
    cuisines: new Set<Cuisine>(),
    mealTypes: new Set<MealType>(),
    spices: new Set<string>(),
    ambition: new Set<Ambition>(),
    excluded: new Set<string>(),
    difficulty: new Set<CookingDifficulty>(),
    ranges: Object.fromEntries(RANGE_KEYS.map(k => [k, null])) as Record<RangeKey, Range | null>,
});

export const accumulateFilterOptions = (arr: FilterOptions[]): AccumulatedFilterOptions => {
    const aggregated = arr.reduce((acc, {preferences, responseOptions}) => {
        if (preferences) {
            if (preferences.diet && preferences.diet !== 'none') acc.diets.add(preferences.diet);
            preferences.cuisine?.forEach(c => acc.cuisines.add(c));
            preferences.mealType?.forEach(m => acc.mealTypes.add(m));
            preferences.spices?.forEach(s => acc.spices.add(s));
            if (preferences.ambition) acc.ambition.add(preferences.ambition);
            preferences.excluded?.forEach(ex => acc.excluded.add(ex));
        }

        acc.difficulty.add(responseOptions.difficulty);

        const macros = responseOptions.nutritionMacrosTotal;
        const values: Record<RangeKey, number | undefined> = {
            calories: macros?.calories,
            proteinG: macros?.proteinG,
            carbsG: macros?.carbsG,
            fatG: macros?.fatG,
            cookTimeMinutes: responseOptions.cookTimeMinutes,
            prepTimeMinutes: responseOptions.prepTimeMinutes,
            servings: responseOptions.servings,
        };

        for (const key of RANGE_KEYS) {
            const v = values[key];
            if (typeof v === 'number') acc.ranges[key] = extendRange(acc.ranges[key], v);
        }

        return acc;
    }, createInitialFilters());

    return {
        diets: Array.from(aggregated.diets),
        cuisines: Array.from(aggregated.cuisines),
        mealTypes: Array.from(aggregated.mealTypes),
        spices: Array.from(aggregated.spices),
        ambition: Array.from(aggregated.ambition),
        excluded: Array.from(aggregated.excluded),
        difficulty: Array.from(aggregated.difficulty),
        ranges: aggregated.ranges,
    };
};

export type PartialNutrition = DeepPartial<Nutritions>;

const NUTRITION_KEYS = ['calories', 'proteinG', 'carbsG', 'fatG', 'fiberG'] as const;

export const toDisplayNutrition = <T extends PartialNutrition>(
    total: T,
    servings: number,
    totalWeightG: number | undefined,
    mode: NutritionSwitcher,
): T => {
    if (mode === 'total') return total;

    const factor = mode === 'serving' ? 1 / servings : totalWeightG ? 100 / totalWeightG : null;
    if (factor === null) return total;

    const scaled: PartialNutrition = {...total};
    for (const key of NUTRITION_KEYS) {
        const value = total[key];
        if (value !== undefined) scaled[key] = Math.round(value * factor * 10) / 10;
    }
    return scaled as T;
};
