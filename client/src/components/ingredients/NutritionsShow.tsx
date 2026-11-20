import {FormSelect} from "../FormSelect.tsx";

export type NutritionSwitcher = '100g' | 'total' | 'serving';

interface NutritionsShowProps {
    value: NutritionSwitcher;
    onChange: (value: NutritionSwitcher) => void;
    has100g?: boolean;
}

export const NutritionsShow = ({value, onChange, has100g=true}: NutritionsShowProps) => {
    const options = [
        {label: 'Total', value: 'total'},
        {label: 'Per serving', value: 'serving'},
        ...(has100g ? [{label: 'Per 100g', value: '100g'}] : []),
    ];

    return (
        <FormSelect
            label="Show Mode"
            options={options}
            value={value}
            onChange={e => onChange(e.target.value as NutritionSwitcher)}
        />
    );
};
