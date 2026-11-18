import {type AccumulatedFilterOptions, type RangeKey, type Ranges} from "@ai-chef/shared";
import {DIET_LABELS, AMBITION_LABELS, CUISINE_LABELS, MEAL_TYPE_LABELS} from "./ingredients/preferenceOptions.ts";
import {ChipGroup} from "./ChipGroup.tsx";
import {RangeSlider} from "./RangeSlider.tsx";
import {useState} from "react";
import {ChevronDown, SlidersHorizontal, X} from "lucide-react";

const GROUPS = [
    {key: 'diets', label: 'Diet', labels: DIET_LABELS},
    {key: 'cuisines', label: 'Cuisine', labels: CUISINE_LABELS},
    {key: 'mealTypes', label: 'Meal type', labels: MEAL_TYPE_LABELS},
    {key: 'ambition', label: 'Ambition', labels: AMBITION_LABELS},
    {key: 'difficulty', label: 'Difficulty'},
    {key: 'spices', label: 'Spices'},
    {key: 'excluded', label: 'Excluded'},
] as const satisfies readonly {key: keyof AccumulatedFilterOptions; label: string, labels?: Record<string, string>}[];

const RANGES = [
    {key: 'calories', label: 'Calories', unit: 'kcal'},
    {key: 'proteinG', label: 'Protein', unit: 'g'},
    {key: 'carbsG', label: 'Carbs', unit: 'g'},
    {key: 'fatG', label: 'Fat', unit: 'g'},
    {key: 'cookTimeMinutes', label: 'Cooking time', unit: 'm'},
    {key: 'prepTimeMinutes', label: 'Preparing time', unit: 'm'},
    {key: 'servings', label: 'Servings', unit: ''},
] as const satisfies readonly {key: keyof Ranges; label: string, unit: 'g' | 'kcal' | 'm' | ''}[];

type GroupKey = (typeof GROUPS)[number]['key'];

export interface Selected {
    groups: Partial<Record<GroupKey, string[]>>;
    ranges: Partial<Record<RangeKey, {min: number; max: number}>>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const EMPTY_SELECTED: Selected = {groups: {}, ranges: {}};

export interface FilterSidebarProps {
    filterOptions: AccumulatedFilterOptions | null,
    selected: Selected,
    onChange: (filters: Selected) => void,
    className?: string,
}

export const FilterSidebar = ({filterOptions, selected, onChange, className=''}: FilterSidebarProps) => {
    const [open, setOpen] = useState(false);

    if (!filterOptions) return null;

    const activeCount =
        Object.values(selected.groups).reduce((sum, arr) => sum + (arr?.length ?? 0), 0) +
        Object.keys(selected.ranges).length;

    return (
        <section className={`rounded-xl border border-bg-lighter ${className}`}>
            <div className="flex items-center justify-between gap-2 p-3">
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    aria-controls="recipe-filters"
                    className="flex flex-1 cursor-pointer items-center gap-2 text-left font-semibold hover:bg-transparent!"
                >
                    <SlidersHorizontal className="size-4" aria-hidden/>
                    Filters
                    {activeCount > 0 && (
                        <span className="rounded-full bg-text px-2 py-0.5 text-xs font-medium text-bg">{activeCount}</span>
                    )}
                    <ChevronDown className={`ml-auto size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden/>
                </button>
                {activeCount > 0 && (
                    <button
                        type="button"
                        onClick={() => onChange(EMPTY_SELECTED)}
                        className="flex cursor-pointer items-center gap-1 text-sm text-neutral hover:bg-transparent! hover:text-text"
                    >
                        <X className="size-3.5" aria-hidden/>
                        Reset
                    </button>
                )}
            </div>

            <div
                id="recipe-filters"
                className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
            >
                <div className="overflow-hidden">
                    <div className="flex flex-col gap-4 border-t border-bg-lighter p-3">
                        {GROUPS.map((group) => {
                            const values: readonly string[] = filterOptions[group.key];
                            if (values.length === 0) return null;

                            const labels: Record<string, string> | undefined = 'labels' in group ? group.labels : undefined;
                            const options = values.map(v => ({value: v, label: labels?.[v] ?? v}));

                            return (
                                <div key={group.key} className="flex flex-col gap-1">
                                    <span className="text-sm font-semibold">{group.label}</span>
                                    <ChipGroup
                                        options={options}
                                        selectedValues={selected.groups[group.key] ?? []}
                                        onChange={(next) => onChange({...selected, groups: {...selected.groups, [group.key]: next}})}
                                        manyOptions
                                    />
                                </div>
                            );
                        })}

                        <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                            {RANGES.map(({key, label, unit}) => {
                                const range = filterOptions.ranges[key];
                                if (!range) return null;
                                return (
                                    <RangeSlider
                                        key={key}
                                        label={label}
                                        unit={unit}
                                        min={range.min}
                                        max={range.max}
                                        value={selected.ranges[key] ?? {min: range.min, max: range.max}}
                                        onChange={(next) => onChange({...selected, ranges: {...selected.ranges, [key]: next}})}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
