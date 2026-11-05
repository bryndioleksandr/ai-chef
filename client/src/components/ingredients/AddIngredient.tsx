import {IngredientInput} from "./IngredientInput.tsx";
import {AmountInput} from "./AmountInput.tsx";
import {UnitSelect} from "./UnitSelect.tsx";
import {ButtonLink} from "../ButtonLink.tsx";
import {CirclePlus} from "lucide-react";
import {useState} from "react";
import type {Ingredient, IngredientUnit} from "./types.ts";

export const AddIngredient = ({onIngredientAdd}) => {
    const [ingredient, setIngredient] = useState<string>('')
    const [amount, setAmount] = useState<string>('')
    const [unit, setUnit] = useState<IngredientUnit>('g')

    const handleAdd = () => {
        const newIngredient: Ingredient = {
            ingredient: ingredient.trim(),
            amount: amount,
            unit,
        };

        onIngredientAdd(newIngredient);

        setIngredient('');
        setAmount('');
        setUnit('g');
    }

    return (
        <div className="flex flex-col gap-3 p-3">
            <IngredientInput value={ingredient} onChange={setIngredient}/>
            <div className="grid grid-cols-2 gap-3">
                <AmountInput  value={amount} onChange={setAmount}/>
                <UnitSelect  value={unit} onChange={setUnit}/>
            </div>
            <ButtonLink buttonText='Add ingredient' icon={<CirclePlus/>} iconPosition='right' className='justify-center'
                        onClick={handleAdd}/>
        </div>
    )
}