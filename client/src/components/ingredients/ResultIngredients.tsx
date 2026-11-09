import {AddIngredient} from "./AddIngredient.tsx";
import type {Ingredient} from "../../schemas/ingredient.schema.ts";
import {useState} from "react";
import {IngredientLabel} from "./IngredientLabel.tsx";
import {Sparkles} from "lucide-react";
import {ButtonLink} from "../ButtonLink.tsx";
import {RecipePreferences} from "./RecipePreferences.tsx";

export const ResultIngredients = () => {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);

    const handleAddIngredient = (newIngredient: Ingredient) => {
        setIngredients(prev => [...prev, newIngredient]);
    }
    const handleRemoveIngredient = (id: string) => {
        setIngredients(prev => prev.filter(item => item.id !== id));
    }

    const handleGenerateRecipe = () => {

    }
    return (
        <div className="flex flex-col">
            <div className="flex flex-col gap-2">
                <span>Add an ingredient</span>
                <AddIngredient onIngredientAdd={handleAddIngredient}/>
            </div>
            <RecipePreferences />
            <div className="flex flex-col gap-2 p-3">
                {ingredients.length === 0 ? (
                    <span>No ingredients yet...</span>
                ) : (
                    <>
                        <span>Your ingredients</span>
                        <div className="flex flex-col gap-2 px-2 py-4 border border-neutral rounded-xl">
                            {ingredients.map(item => (
                                <IngredientLabel
                                    key={item.id}
                                    {...item}
                                    onCrossClick={handleRemoveIngredient}
                                />
                            ))}
                        </div>
                        <ButtonLink buttonText='Generate recipe' icon={<Sparkles/>} iconPosition='right' className='justify-center'
                                    onClick={handleGenerateRecipe}/>
                    </>
                )}
            </div>
        </div>
    )
}