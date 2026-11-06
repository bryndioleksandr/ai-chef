import {IngredientInput} from "./IngredientInput.tsx";
import {AmountInput} from "./AmountInput.tsx";
import {UnitSelect} from "./UnitSelect.tsx";
import {ButtonLink} from "../ButtonLink.tsx";
import {CirclePlus} from "lucide-react";
import {useState} from "react";
import type {IngredientUnit} from "./types.ts";
import {ingredientSchema} from "../../schemas/ingredient.schema.ts";

export const AddIngredient = ({onIngredientAdd}) => {
    const [ingredient, setIngredient] = useState<string>('');
    const [amount, setAmount] = useState<string>('');
    const [unit, setUnit] = useState<IngredientUnit>('g');
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    const handleAdd = () => {
        const result = ingredientSchema.safeParse({
            ingredient,
            amount,
            unit,
        });
        if (!result.success) {
            setFieldErrors(result.error.flatten().fieldErrors);
            return;
        }
        setFieldErrors({});
        onIngredientAdd(result.data);

        setIngredient('');
        setAmount('');
        setUnit('g');
    }

    return (
        <div className="flex flex-col gap-3 p-3">
            <IngredientInput value={ingredient} error={fieldErrors?.ingredient ? fieldErrors?.ingredient[0] : undefined} onChange={setIngredient}/>
            <div className="grid grid-cols-2 gap-3">
                <AmountInput  value={amount} error={fieldErrors?.amount ? fieldErrors?.amount[0] : undefined} onChange={setAmount}/>
                <UnitSelect  value={unit} onChange={setUnit}/>
            </div>
            <ButtonLink buttonText='Add ingredient' icon={<CirclePlus/>} iconPosition='right' className='justify-center'
                        onClick={handleAdd}/>
        </div>
    )
}