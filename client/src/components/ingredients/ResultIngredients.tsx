import {AddIngredient} from "./AddIngredient.tsx";
import type {Ingredient} from "./types.ts";
import {useState} from "react";
import {IngredientLabel} from "./IngredientLabel.tsx";

export const ResultIngredients = () => {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);

    const handleAddIngredient = (newIngredient: Ingredient)=> {
        setIngredients(prev => [...prev, newIngredient]);
    }
    const handleRemoveIngredient = (ingredientName: string) => {
        setIngredients(prev => prev.filter(item => item.ingredient !== ingredientName));
    }

    return (
        <div className="flex flex-col">
            <div className="flex flex-col gap-2">
                <span>Add an ingredient</span>
                <AddIngredient onIngredientAdd={handleAddIngredient}/>
            </div>
            <div className="flex flex-col gap-2">
                <span>Your ingredients</span>
                {ingredients.map(item => (
                    <IngredientLabel ingredient={item.ingredient} amount={item.amount} unit={item.unit} onCrossClick={handleRemoveIngredient}/>
                ))}
            </div>
        </div>
    )
}