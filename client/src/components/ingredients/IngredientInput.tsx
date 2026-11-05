import { Search } from 'lucide-react';
import {FormField} from "../FormField.tsx";
import {useState} from "react";

export const IngredientInput = () => {
    const [ingredient, setIngredient] = useState<string>('')
    return (
        <FormField value={ingredient} label='Ingredient' icon={<Search/>} onChange={e => setIngredient(e.target.value)} />
    )
}