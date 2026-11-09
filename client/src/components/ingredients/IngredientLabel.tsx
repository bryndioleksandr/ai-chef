import type {Ingredient, Quantity} from "../../schemas/ingredient.schema.ts";
import {Utensils} from 'lucide-react';
import {CloseButton} from "../CloseButton.tsx";
import React from "react";

interface LabelProps extends Ingredient {
    onCrossClick?: (id: string) => void;
    icon?: React.ReactNode,
}

const describeQuantity = (quantity: Quantity): string => {
    switch (quantity.type) {
        case 'exact':
            return `${quantity.amount} ${quantity.unit}`;
        case 'plenty':
            return 'plenty';
        case 'to_taste':
            return 'to taste';
        default: {
            return quantity;
        }
    }
};

export const IngredientLabel = ({id, name, quantity, icon, onCrossClick}:LabelProps) => {
    return (
        <div className="relative flex flex-row gap-8 px-2 justify-start items-center">
            {icon ? (icon) : (<Utensils/>)}
            <div className="data-wrapper flex flex-col ">
                <span className='text-text'>{name}</span>
                <span className='text-text-lighter'>{describeQuantity(quantity)}</span>
            </div>
            <CloseButton
                label={`Remove ${name}`}
                onClick={() => onCrossClick?.(id)}
                className="absolute right-1 top-1/2 -translate-y-1/2"
            />
        </div>
    )
}