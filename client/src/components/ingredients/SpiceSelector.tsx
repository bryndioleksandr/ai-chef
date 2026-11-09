import {useState} from "react";
import {Plus} from "lucide-react";
import {ChipGroup} from "../ChipGroup.tsx";
import {Chip} from "../Chip.tsx";
import {FormField} from "../FormField.tsx";
import {MAX_SPICES, spiceSchema} from "../../schemas/recipe-request.schema.ts";
import {SPICE_OPTIONS, SPICE_PRESETS, capitalize} from "./preferenceOptions.ts";

interface SpiceSelectorProps {
    value: string[];
    onChange: (spices: string[]) => void;
}

const isPreset = (spice: string) => (SPICE_PRESETS as readonly string[]).includes(spice);

export const SpiceSelector = ({value, onChange}: SpiceSelectorProps) => {
    const [draft, setDraft] = useState('');
    const [error, setError] = useState<string | undefined>();

    const selectedPresets = value.filter(isPreset);
    const customSpices = value.filter(spice => !isPreset(spice));

    const handlePresetsChange = (nextPresets: string[]) => onChange([...customSpices, ...nextPresets]);

    const handleAddCustom = () => {
        const result = spiceSchema.safeParse(draft);
        if (!result.success) {
            setError(result.error.issues[0]?.message);
            return;
        }
        if (value.includes(result.data)) {
            setError('Already added');
            return;
        }
        if (value.length >= MAX_SPICES) {
            setError(`At most ${MAX_SPICES} spices`);
            return;
        }
        onChange([...value, result.data]);
        setDraft('');
        setError(undefined);
    };

    const handleRemoveCustom = (spice: string) => onChange(value.filter(item => item !== spice));

    return (
        <div className="flex flex-col gap-3">
            <ChipGroup options={SPICE_OPTIONS} selectedValues={selectedPresets} manyOptions
                       onChange={handlePresetsChange}/>

            {customSpices.length > 0 && (
                <div className="flex flex-wrap gap-2" aria-label="Your custom spices">
                    {customSpices.map(spice => (
                        <Chip key={spice} label={`${capitalize(spice)} ✕`} selected
                              onClick={() => handleRemoveCustom(spice)}/>
                    ))}
                </div>
            )}

            <div className="flex flex-row items-start gap-2">
                <div className="flex-1">
                    <FormField
                        label="Add other spice"
                        name="custom-spice"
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
                    aria-label="Add spice"
                    onClick={handleAddCustom}
                    className="flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center rounded-lg border border-gray-600 text-neutral transition-colors hover:border-text/60 hover:bg-text/10 hover:text-text"
                >
                    <Plus/>
                </button>
            </div>
        </div>
    );
};
