import {AddIngredient} from "./AddIngredient.tsx";
import type {Ingredient} from "./types.ts";
import {useState} from "react";
import {IngredientLabel} from "./IngredientLabel.tsx";
import {Sparkles} from "lucide-react";
import {ButtonLink} from "../ButtonLink.tsx";

export const ResultIngredients = () => {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);

    const handleAddIngredient = (newIngredient: Ingredient) => {
        setIngredients(prev => [...prev, newIngredient]);
    }
    const handleRemoveIngredient = (ingredientName: string) => {
        setIngredients(prev => prev.filter(item => item.ingredient !== ingredientName));
    }

    const handleGenerateRecipe = () => {

    }
    return (
        <div className="flex flex-col">
            <div className="flex flex-col gap-2">
                <span>Add an ingredient</span>
                <AddIngredient onIngredientAdd={handleAddIngredient}/>
            </div>
            <div className="flex flex-col gap-2 p-3">
                {ingredients.length === 0 ? (
                    <span>No ingredients yet...</span>
                ) : (
                    <>
                        <span>Your ingredients</span>
                        <div className="flex flex-col gap-2 px-2 py-4 border border-neutral rounded-xl">
                            {ingredients.map((item, index) => (
                                <div
                                    key={index}
                                    className={`${index % 2 === 0 ? 'bg-bg' : 'bg-bg'}`}
                                >
                                    <IngredientLabel
                                        ingredient={item.ingredient}
                                        amount={item.amount}
                                        unit={item.unit}
                                        onCrossClick={handleRemoveIngredient}
                                    />
                                </div>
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