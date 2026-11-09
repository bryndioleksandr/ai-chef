import {FormSelect} from "../FormSelect.tsx";
import {INGREDIENT_UNITS, type IngredientUnit} from "../../schemas/ingredient.schema.ts";

const UNIT_LABELS: Record<IngredientUnit, string> = {
    g: 'Grams (g)',
    kg: 'Kilograms (kg)',
    ml: 'Milliliters (ml)',
    l: 'Liters (l)',
    pcs: 'Pieces (pcs)',
    tsp: 'Teaspoons (tsp)',
    tbsp: 'Tablespoons (tbsp)',
};

const units = INGREDIENT_UNITS.map(unit => ({label: UNIT_LABELS[unit], value: unit}));

interface UnitSelectProps {
    value: IngredientUnit;
    onChange: (value: IngredientUnit) => void;
    error?: string;
}

export const UnitSelect = ({value, onChange, error}: UnitSelectProps) => {
    return (
        <FormSelect
            label="Unit"
            name="unit"
            options={units}
            value={value}
            error={error}
            onChange={e => onChange(e.target.value as IngredientUnit)}
        />
    );
};
