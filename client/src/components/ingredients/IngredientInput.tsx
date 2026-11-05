import { Search } from 'lucide-react';
import {FormField} from "../FormField.tsx";

interface IngredientInputProps {
    value: string;
    onChange: (value:string) => void;
}

export const IngredientInput = ({value, onChange}:IngredientInputProps) => {
    return (
        <FormField value={value} label='Ingredient' icon={<Search/>} onChange={e => onChange(e.target.value)} />
    )
}