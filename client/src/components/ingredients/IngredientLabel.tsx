import type {Ingredient} from "./types.ts";
import {Utensils} from 'lucide-react';

interface LabelProps extends Ingredient {
    onCrossClick?: (ingredientName: string) => void;
}

export const IngredientLabel = ({ingredient, amount, unit, icon, onCrossClick}:LabelProps) => {
    return (
        <div className="relative flex flex-row gap-8 px-2 justify-start">
            {icon ? (icon) : (<Utensils/>)}
            <div className="data-wrapper flex flex-col">
                <span className='text-text'>{ingredient}</span>
                <span className='text-text-lighter'>{amount} {unit}</span>
            </div>
            <div className="absolute right-1" onClick={() => onCrossClick(ingredient)}>x</div>
        </div>
    )
}