import type {Ingredient} from "./types.ts";
import {Utensils} from 'lucide-react';
import {CloseButton} from "../CloseButton.tsx";

interface LabelProps extends Ingredient {
    onCrossClick?: (ingredientName: string) => void;
}

export const IngredientLabel = ({ingredient, amount, unit, icon, onCrossClick}:LabelProps) => {
    return (
        <div className="relative flex flex-row gap-8 px-2 justify-start items-center">
            {icon ? (icon) : (<Utensils/>)}
            <div className="data-wrapper flex flex-col ">
                <span className='text-text'>{ingredient}</span>
                <span className='text-text-lighter'>{amount} {unit}</span>
            </div>
            <CloseButton
                label={`Remove ${ingredient}`}
                onClick={() => onCrossClick?.(ingredient)}
                className="absolute right-1 top-1/2 -translate-y-1/2"
            />
        </div>
    )
}