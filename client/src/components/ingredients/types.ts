import React from "react";

export type IngredientUnit = 'g' | 'kg' | 'pcs' | 'l' | 'ml';

export interface Ingredient {
    ingredient: string;
    amount: string;
    unit: IngredientUnit;
    icon?: React.ReactNode;
}