import {useState} from "react";
import {Plus} from "lucide-react";
import {ChipGroup} from "../ChipGroup.tsx";
import {Chip} from "../Chip.tsx";
import {FormField} from "../FormField.tsx";
import {MAX_EXCLUDED, excludedItemSchema} from "@ai-chef/shared";
import {EXCLUDED_OPTIONS, EXCLUDED_PRESETS, capitalize} from "./preferenceOptions.ts";

interface ExcludedSelectorProps {
    value: string[];
    onChange: (excluded: string[]) => void;
}

const isPreset = (item: string) => (EXCLUDED_PRESETS as readonly string[]).includes(item);

export const ExcludedSelector = ({value, onChange}: ExcludedSelectorProps) => {
    const [draft, setDraft] = useState('');
    const [error, setError] = useState<string | undefined>();

    const selectedPresets = value.filter(isPreset);
    const customItems = value.filter(item => !isPreset(item));

    const handlePresetsChange = (nextPresets: string[]) => {
        const next = [...customItems, ...nextPresets];
        if (next.length > MAX_EXCLUDED) {
            setError(`At most ${MAX_EXCLUDED} items`);
            return;
        }
        setError(undefined);
        onChange(next);
    };

    const handleAddCustom = () => {
        const result = excludedItemSchema.safeParse(draft);
        if (!result.success) {
            setError(result.error.issues[0]?.message);
            return;
        }
        if (value.includes(result.data)) {
            setError('Already added');
            return;
        }
        if (value.length >= MAX_EXCLUDED) {
            setError(`At most ${MAX_EXCLUDED} items`);
            return;
        }
        onChange([...value, result.data]);
        setDraft('');
        setError(undefined);
    };

    const handleRemoveCustom = (item: string) => onChange(value.filter(existing => existing !== item));

    return (
        <div className="flex flex-col gap-3">
            <ChipGroup options={EXCLUDED_OPTIONS} selectedValues={selectedPresets} manyOptions
                       onChange={handlePresetsChange}/>

            {customItems.length > 0 && (
                <div className="flex flex-wrap gap-2" aria-label="Your excluded ingredients">
                    {customItems.map(item => (
                        <Chip key={item} label={`${capitalize(item)} ✕`} selected
                              onClick={() => handleRemoveCustom(item)}/>
                    ))}
                </div>
            )}

            <div className="flex flex-row items-start gap-2">
                <div className="flex-1">
                    <FormField
                        label="Add other ingredient"
                        name="custom-excluded"
                        value={draft}
                        error={error}
                        onChange={e => {
                            setDraft(e.target.value);
                            setError(undefined);
                        }}
                        onKeyDown={e => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustom();
                            }
                        }}
                    />
                </div>
                <button
                    type="button"
                    aria-label="Add excluded ingredient"
                    onClick={handleAddCustom}
                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-lg border border-gray-600 text-neutral transition-colors hover:border-text/60 hover:bg-text/10 hover:text-text"
                >
                    <Plus/>
                </button>
            </div>
        </div>
    );
};
