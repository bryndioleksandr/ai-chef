import {useState, type ReactNode} from "react";
import {AnimatePresence, motion} from "motion/react";
import {SlidersHorizontal, ChevronDown} from 'lucide-react';
import {Counter} from "../Counter.tsx";
import {ChipGroup} from "../ChipGroup.tsx";
import {Chip} from "../Chip.tsx";
import {SpiceSelector} from "./SpiceSelector.tsx";
import {ExcludedSelector} from "./ExcludedSelector.tsx";
import type {Ambition, Cuisine, Diet, ExtraIngredients, MealType, Preferences} from "@ai-chef/shared";
import {
    AMBITION_OPTIONS,
    CUISINE_OPTIONS,
    DIET_OPTIONS,
    EXTRA_INGREDIENTS_OPTIONS,
    MAX_TIME_OPTIONS,
    MEAL_TYPE_OPTIONS,
    PANTRY_OPTIONS,
    labelsOf,
} from "./preferenceOptions.ts";

interface SectionProps {
    title: string;
    hint?: string;
    children: ReactNode;
}

interface RecipePreferencesProps {
    value: Partial<Preferences>;
    onChange: (next: Partial<Preferences>) => void;
}

const Section = ({title, hint, children}: SectionProps) => (
    <div className="flex flex-col gap-2">
        <div className="flex flex-col">
            <span className="text-sm font-semibold uppercase tracking-wide text-neutral">{title}</span>
            {hint && <span className="text-xs text-neutral/70">{hint}</span>}
        </div>
        {children}
    </div>
);

export const RecipePreferences = ({value, onChange}: RecipePreferencesProps) => {
    const [isExpanded, setIsExpanded] = useState<boolean>(false);

    const update = (patch: Partial<Preferences>) => onChange({...value, ...patch});

    const servings = value.servings ?? 1;
    const selectedCuisines: Cuisine[] = value.cuisine ?? [];
    const mealTypes: MealType[] = value.mealType ?? [];
    const spices = value.spices ?? [];
    const extraIngredients: ExtraIngredients[] = value.allowExtraIngredients ? [value.allowExtraIngredients] : [];
    const ambition: Ambition[] = value.ambition ? [value.ambition] : [];
    const diet: Diet[] = value.diet ? [value.diet] : [];
    const maxTime: string[] = value.maxTimeMinutes ? [String(value.maxTimeMinutes)] : [];
    const excluded = value.excluded ?? [];
    const pantry: ('yes' | 'no')[] =
        value.assumePantryStaples === undefined ? [] : [value.assumePantryStaples ? 'yes' : 'no'];

    const summaryParts = [
        `${servings} ${servings === 1 ? 'serving' : 'servings'}`,
        ...(value.maxTimeMinutes ? [`≤ ${labelsOf(MAX_TIME_OPTIONS, maxTime)[0]}`] : []),
        ...[
            labelsOf(CUISINE_OPTIONS, selectedCuisines),
            labelsOf(MEAL_TYPE_OPTIONS, mealTypes),
            labelsOf(AMBITION_OPTIONS, ambition),
            labelsOf(EXTRA_INGREDIENTS_OPTIONS, extraIngredients),
            labelsOf(DIET_OPTIONS, diet),
        ]
            .filter(group => group.length > 0)
            .map(group => group.join(', ')),
        ...(spices.length > 0 ? [`${spices.length} ${spices.length === 1 ? 'spice' : 'spices'}`] : []),
        ...(excluded.length > 0 ? [`${excluded.length} excluded`] : []),
        ...(value.assumePantryStaples === undefined ? [] : [value.assumePantryStaples ? 'Pantry staples' : 'No pantry staples']),
    ];
    const hasPreferences = summaryParts.length > 1;

    return (
        <div className='m-3 overflow-hidden rounded-xl border border-white/20 bg-bg-darker/40 shadow-xl'>
            <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls="recipe-preferences-panel"
                onClick={() => setIsExpanded(prev => !prev)}
                className="flex w-full items-center justify-between gap-3 p-3 text-left hover:bg-bg-lighter/30"
            >
                <span className="flex items-center gap-3">
                    <SlidersHorizontal size={20}/>
                    <span className="font-medium">Recipe preferences</span>
                    <Chip label='Optional' selected={false} isInteractive={false}/>
                </span>
                <motion.span animate={{rotate: isExpanded ? 180 : 0}} transition={{duration: 0.2}}>
                    <ChevronDown/>
                </motion.span>
            </button>

            <AnimatePresence initial={false} mode="wait">
                {isExpanded ? (
                    <motion.div
                        key="panel"
                        id="recipe-preferences-panel"
                        initial={{height: 0, opacity: 0}}
                        animate={{height: 'auto', opacity: 1}}
                        exit={{height: 0, opacity: 0}}
                        transition={{duration: 0.25, ease: 'easeOut'}}
                        className="overflow-hidden"
                    >
                        <div className="flex flex-col gap-6 border-t border-white/10 p-4">
                            <Section title="Servings">
                                <Counter value={servings} max={12} onChange={servings => update({servings})}/>
                            </Section>
                            <Section title="Max cooking time" hint="Total time, prep + cooking. Leave empty for no limit">
                                <ChipGroup options={MAX_TIME_OPTIONS} selectedValues={maxTime}
                                           onChange={([minutes]) => update({maxTimeMinutes: minutes ? Number(minutes) : undefined})}/>
                            </Section>
                            <Section title="Cuisine" hint="Pick any, or leave empty for anything">
                                <ChipGroup options={CUISINE_OPTIONS} selectedValues={selectedCuisines} manyOptions
                                           onChange={cuisine => update({cuisine})}/>
                            </Section>
                            <Section title="Meal type">
                                <ChipGroup options={MEAL_TYPE_OPTIONS} selectedValues={mealTypes} manyOptions
                                           onChange={mealType => update({mealType})}/>
                            </Section>
                            <Section title="Effort" hint="How adventurous are you feeling tonight? Leave empty and we'll choose for you">
                                <ChipGroup options={AMBITION_OPTIONS} selectedValues={ambition}
                                           onChange={([ambition]) => update({ambition})}/>
                            </Section>
                            <Section title="Extra ingredients" hint="Can the recipe ask you to buy something?">
                                <ChipGroup options={EXTRA_INGREDIENTS_OPTIONS} selectedValues={extraIngredients}
                                           onChange={([allowExtraIngredients]) => update({allowExtraIngredients})}/>
                            </Section>
                            <Section title="Pantry staples" hint="Can the recipe assume you have them at home?">
                                <ChipGroup options={PANTRY_OPTIONS} selectedValues={pantry}
                                           onChange={([choice]) => update({assumePantryStaples: choice === undefined ? undefined : choice === 'yes'})}/>
                            </Section>
                            <Section title="Diet">
                                <ChipGroup options={DIET_OPTIONS} selectedValues={diet}
                                           onChange={([diet]) => update({diet})}/>
                            </Section>
                            <Section title="Spices" hint="What's in your spice rack. Leave empty and we'll assume common ones">
                                <SpiceSelector value={spices} onChange={spices => update({spices})}/>
                            </Section>
                            <Section title="Exclude" hint="Ingredients to avoid. Best effort only, always check labels yourself for allergies">
                                <ExcludedSelector value={excluded} onChange={excluded => update({excluded})}/>
                            </Section>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="summary"
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                        className="flex flex-wrap items-center gap-2 border-t border-white/10 px-3 py-3"
                    >
                        {summaryParts.map(part => (
                            <Chip key={part} label={part} selected={hasPreferences} isInteractive={false}/>
                        ))}
                        {!hasPreferences && <span className="text-sm text-neutral">No preferences set</span>}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
