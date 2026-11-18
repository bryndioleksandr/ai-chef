import {FormSelect} from "../FormSelect.tsx";
import type {NutritionSwitcher} from "./RecipeResult.tsx";

interface NutritionsShowProps {
    value: NutritionSwitcher;
    onChange: (value: NutritionSwitcher) => void;
    error?: string;
}

export const NutritionsShow = ({value, onChange}:NutritionsShowProps) => {
    return (
        <FormSelect label={'show'} options={[{label: 'Total', value: 'total'}, {label: 'Per serving', value: 'serving'}]}
                    value={value}
                    onChange={e => onChange(e.target.value as NutritionSwitcher)}
        />
    )
}