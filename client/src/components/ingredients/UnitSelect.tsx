import {FormSelect} from "../FormSelect.tsx";
import type {IngredientUnit} from "./types.ts";
import {useState} from "react";

const units = [
    { label: 'Grams (g)', value: 'g' },
    { label: 'Kilograms (kg)', value: 'kg' },
    { label: 'Milliliters (ml)', value: 'ml' },
    { label: 'Liters (l)', value: 'l' },
    { label: 'Pieces (pcs)', value: 'pcs' },
];

export const UnitSelect = () => {
    const [unit, setUnit] = useState<IngredientUnit>('g')
    return (
        <FormSelect
            label="Unit"
            name="unit"
            options={units}
            value={unit}
            onChange={e => setUnit(e.target.value as IngredientUnit)}
        />
    )
}