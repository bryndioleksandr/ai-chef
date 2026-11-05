import {FormSelect} from "../FormSelect.tsx";
import type {IngredientUnit} from "./types.ts";

const units = [
    { label: 'Grams (g)', value: 'g' },
    { label: 'Kilograms (kg)', value: 'kg' },
    { label: 'Milliliters (ml)', value: 'ml' },
    { label: 'Liters (l)', value: 'l' },
    { label: 'Pieces (pcs)', value: 'pcs' },
];

interface AmountInputProps {
    value: string;
    onChange: (value:IngredientUnit) => void;
}

export const UnitSelect = ({value, onChange}:AmountInputProps) => {
    return (
        <FormSelect
            label="Unit"
            name="unit"
            options={units}
            value={value}
            onChange={e => onChange(e.target.value as IngredientUnit)}
        />
    )
}