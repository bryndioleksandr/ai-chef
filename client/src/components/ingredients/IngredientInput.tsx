import { Search } from 'lucide-react';
import {FormField} from "../FormField.tsx";

interface IngredientInputProps {
    value: string;
    onChange: (value:string) => void;
    error?: string;
}

export const IngredientInput = ({value, onChange, error}:IngredientInputProps) => {
    return (
        <FormField value={value} label='Ingredient' icon={<Search/>} error={error} onChange={e => onChange(e.target.value)} />
    )
}