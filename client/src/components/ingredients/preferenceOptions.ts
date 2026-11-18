import {
    CUISINES, DIETS, MEAL_TYPES, EXTRA_INGREDIENTS, AMBITIONS,
    type Cuisine, type Diet, type MealType, type ExtraIngredients, type Ambition,
} from "@ai-chef/shared";
import type {ChipOption} from "../ChipGroup.tsx";

export const CUISINE_LABELS: Record<Cuisine, string> = {
    italian: 'Italian',
    asian: 'Asian',
    mexican: 'Mexican',
    mediterranean: 'Mediterranean',
    american: 'American',
    indian: 'Indian',
    french: 'French',
    ukrainian: 'Ukrainian',
};

export const DIET_LABELS: Record<Diet, string> = {
    none: 'No specific diet',
    vegetarian: 'Vegetarian',
    vegan: 'Vegan',
    pescatarian: 'Pescatarian',
    keto: 'Keto',
    gym_lean_bulk: 'Lean bulk',
    gym_bulk: 'Bulk',
    gym_cutting: 'Cutting',
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snack',
    dessert: 'Dessert',
};

export const EXTRA_INGREDIENTS_LABELS: Record<ExtraIngredients, string> = {
    none: 'Only my ingredients',
    few: 'A few extra ingredients',
    any: 'Any ingredients',
};

export const AMBITION_LABELS: Record<Ambition, string> = {
    simple: 'Quick & simple',
    moderate: 'Some technique',
    ambitious: 'Challenge me',
};

const toOptions = <T extends string>(values: readonly T[], labels: Record<T, string>): ChipOption<T>[] =>
    values.map(value => ({value, label: labels[value]}));

export const CUISINE_OPTIONS = toOptions(CUISINES, CUISINE_LABELS);
export const DIET_OPTIONS = toOptions(DIETS, DIET_LABELS);
export const MEAL_TYPE_OPTIONS = toOptions(MEAL_TYPES, MEAL_TYPE_LABELS);
export const AMBITION_OPTIONS = toOptions(AMBITIONS, AMBITION_LABELS);
export const EXTRA_INGREDIENTS_OPTIONS = toOptions(EXTRA_INGREDIENTS, EXTRA_INGREDIENTS_LABELS);


export const MAX_TIME_PRESETS = [15, 30, 45, 60, 90, 120] as const;

export const MAX_TIME_OPTIONS: ChipOption<string>[] = MAX_TIME_PRESETS.map(minutes => ({
    value: String(minutes),
    label: minutes >= 60 && minutes % 60 === 0 ? `${minutes / 60} h` : `${minutes} min`,
}));

export const EXCLUDED_PRESETS = [
    'gluten', 'dairy', 'eggs', 'peanuts', 'tree nuts', 'soy', 'fish', 'shellfish', 'pork', 'mushrooms',
] as const;

export const EXCLUDED_OPTIONS: ChipOption<string>[] =
    EXCLUDED_PRESETS.map(value => ({value, label: value.charAt(0).toUpperCase() + value.slice(1)}));

export const PANTRY_OPTIONS: ChipOption<'yes' | 'no'>[] = [
    {value: 'yes', label: 'Yes: salt, pepper, oil, water'},
    {value: 'no', label: 'No: only what I listed'},
];

export const SPICE_PRESETS = [
    'paprika', 'smoked paprika', 'cumin', 'coriander', 'turmeric', 'curry powder',
    'oregano', 'basil', 'thyme', 'rosemary', 'dill', 'parsley', 'bay leaf',
    'chili flakes', 'cayenne', 'garlic powder', 'onion powder', 'ginger',
    'cinnamon', 'nutmeg', 'cardamom', 'mustard seeds',
] as const;

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const SPICE_OPTIONS: ChipOption<string>[] =
    SPICE_PRESETS.map(value => ({value, label: capitalize(value)}));

export const labelsOf =<T extends string>(options: ChipOption<T>[], values: T[]): string[] =>
    values.map(value => options.find(option => option.value === value)?.label ?? value);
