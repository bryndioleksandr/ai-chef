import type {FilterOptions} from "@ai-chef/shared";

const initialFilters = {
    diets: new Set(),
    cuisines: new Set(),
    mealTypes: new Set(),
    spices: new Set(),
    ambition: new Set(),
    excluded: new Set(),
    difficulty: new Set(),
    ranges: {
        calories: { min: Infinity, max: -Infinity },
        proteinG: { min: Infinity, max: -Infinity },
        carbsG: { min: Infinity, max: -Infinity },
        fatG: { min: Infinity, max: -Infinity },
        cookTimeMinutes: { min: Infinity, max: -Infinity },
        prepTimeMinutes: { min: Infinity, max: -Infinity },
        servings: { min: Infinity, max: -Infinity },
    }
};



export const accumulateFilterOptions = (arr:FilterOptions[]) => {
    const aggregated = arr.reduce((acc, item) => {
        const {preferences, responseOptions} = item;
        if(preferences) {
            if (preferences.diet) acc.diets.add(preferences.diet);
            if (Array.isArray(preferences.cuisine)) preferences.cuisine.forEach(c => acc.cuisines.add(c));
            if (Array.isArray(preferences.mealType)) preferences.mealType.forEach(m => acc.mealTypes.add(m));
            if (Array.isArray(preferences.spices)) preferences.spices.forEach(s => acc.spices.add(s));
            if (Array.isArray(preferences.ambition)) preferences.ambition.forEach(a => acc.ambition.add(a));
            if (Array.isArray(preferences.excluded)) preferences.excluded.forEach(ex => acc.excluded.add(ex));
        }
        if(Array.isArray(responseOptions.difficulty)) responseOptions.difficulty.forEach(d => acc.difficulty.add(d));
        if(typeof responseOptions.servings === 'number') {
            acc.ranges.servings.min = Math.min(acc.ranges.servings.min, preferences.servings);
            acc.ranges.servings.max = Math.max(acc.ranges.servings.max, preferences.servings);
        }
        const { cookTimeMinutes, prepTimeMinutes, nutritionMacrosTotal } = responseOptions;
        if (typeof cookTimeMinutes === 'number') {
            acc.ranges.cookTimeMinutes.min = Math.min(acc.ranges.cookTimeMinutes.min, cookTimeMinutes);
            acc.ranges.cookTimeMinutes.max = Math.max(acc.ranges.cookTimeMinutes.max, cookTimeMinutes);
        }
        if (typeof prepTimeMinutes === 'number') {
            acc.ranges.prepTimeMinutes.min = Math.min(acc.ranges.prepTimeMinutes.min, prepTimeMinutes);
            acc.ranges.prepTimeMinutes.max = Math.max(acc.ranges.prepTimeMinutes.max, prepTimeMinutes);
        }
        if(nutritionMacrosTotal) {
            Object.keys(nutritionMacrosTotal).forEach(macro => {
                const val = nutritionMacrosTotal[macro];
                if(typeof val === 'number') {
                    if (!acc.ranges[macro]) {
                        acc.ranges[macro] = { min: Infinity, max: -Infinity };
                    }
                    acc.ranges[macro].min = Math.min(acc.ranges[macro].min, val);
                    acc.ranges[macro].max = Math.max(acc.ranges[macro].max, val);
                }
            });
        }

        return acc;
    }, initialFilters);

    return {
        diets: Array.from(aggregated.diets),
        cuisines: Array.from(aggregated.cuisines),
        mealTypes: Array.from(aggregated.mealTypes),
        spices: Array.from(aggregated.spices),
        ambition: Array.from(aggregated.ambition),
        excluded: Array.from(aggregated.excluded),
        difficulty: Array.from(aggregated.difficulty),
        ranges: aggregated.ranges,
    }
}