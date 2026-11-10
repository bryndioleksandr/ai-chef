import {AddIngredient} from "./AddIngredient.tsx";
import {recipeRequestSchema, type Ingredient, type Preferences, type RecipeResponse} from "@ai-chef/shared";
import {useEffect, useState} from "react";
import {IngredientLabel} from "./IngredientLabel.tsx";
import {Sparkles} from "lucide-react";
import {ButtonLink} from "../ButtonLink.tsx";
import {RecipePreferences} from "./RecipePreferences.tsx";
import {recipeGeneratorApi} from "../../api/recipe-generator.ts";

export const ResultIngredients = () => {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);
    const [preferences, setPreferences] = useState<Partial<Preferences>>({});
    const [recipe, setRecipe] = useState<RecipeResponse | null>(null);
    const [streamedText, setStreamedText] = useState<string>('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleAddIngredient = (newIngredient: Ingredient) => {
        setIngredients(prev => [...prev, newIngredient]);
    }
    const handleRemoveIngredient = (id: string) => {
        setIngredients(prev => prev.filter(item => item.id !== id));
    }

    const handleGenerateRecipe = async () => {
        const result = recipeRequestSchema.safeParse({
            ingredients,
            preferences,
        });

        if (!result.success) {
            console.error(result.error);
            return;
        }

        setIsGenerating(true);
        setStreamedText('');
        setRecipe(null);

        try {
            const generatedRecipe = await recipeGeneratorApi.generate(
                result.data,
                {
                    onText: (text) => {
                        setStreamedText(prev => prev + text);
                    },
                },
            );

            setRecipe(generatedRecipe);

        } catch (error) {
            console.error('Recipe generation failed:', error);

        } finally {
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        console.log('recipe is:', recipe);
        console.log('streamed text:', streamedText);
    }, [recipe, streamedText])

    return (
        <div className="flex flex-col">
            <div className="flex flex-col gap-2">
                <span>Add an ingredient</span>
                <AddIngredient onIngredientAdd={handleAddIngredient}/>
            </div>
            <RecipePreferences value={preferences} onChange={setPreferences}/>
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