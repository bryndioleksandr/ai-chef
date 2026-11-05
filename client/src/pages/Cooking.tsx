import {AmountInput} from "../components/ingredients/AmountInput.tsx";
import {IngredientInput} from "../components/ingredients/IngredientInput.tsx";
import {IngredientLabel} from "../components/ingredients/IngredientLabel.tsx";
import {UnitSelect} from "../components/ingredients/UnitSelect.tsx";
import {ButtonLink} from "../components/ButtonLink.tsx";
import {CirclePlus} from 'lucide-react';

export const Cooking = () => {
    return (
        <div className='flex flex-col gap-6'>
            <IngredientInput />
            <AmountInput />
            <UnitSelect />
            <IngredientLabel ingredient='Chicken breast' amount='200' unit='g' />
            <ButtonLink buttonText='Add ingredient' icon={<CirclePlus/>} iconPosition='right' className='justify-center' />
        </div>
    )
}