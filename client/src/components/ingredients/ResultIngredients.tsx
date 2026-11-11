import {AddIngredient} from "./AddIngredient.tsx";
import {recipeRequestSchema, type Ingredient, type Preferences, type RecipeResponse} from "@ai-chef/shared";
import {useEffect, useMemo, useRef, useState} from "react";
import {IngredientLabel} from "./IngredientLabel.tsx";
import {Sparkles, Square} from "lucide-react";
import {ButtonLink} from "../ButtonLink.tsx";
import {RecipePreferences} from "./RecipePreferences.tsx";
import {recipeGeneratorApi} from "../../api/recipe-generator.ts";
import {parse} from "partial-json";
import type {DeepPartial, UnsplashImageResponse} from "@ai-chef/shared";
import {RecipeResult} from "./RecipeResult.tsx";

export const ResultIngredients = () => {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);
    const [preferences, setPreferences] = useState<Partial<Preferences>>({});
    const [recipe, setRecipe] = useState<RecipeResponse | null>(null);
    const [streamedText, setStreamedText] = useState<string>('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [image, setImage] = useState<UnsplashImageResponse | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);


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
        setImage(null);
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
            const generatedRecipe = await recipeGeneratorApi.generate(
                result.data,
                {
                    onText: (text) => {
                        setStreamedText(prev => prev + text);
                    },
                    onImage: setImage,
                },
                controller.signal,
            );

            setRecipe(generatedRecipe);

        } catch (error) {
            if (controller.signal.aborted) {
                console.log('Generation cancelled');
                return;
            }
            console.error('Recipe generation failed:', error);

        } finally {
            setIsGenerating(false);
            if(abortControllerRef.current === controller)
            abortControllerRef.current = null;
        }
    };

    const handleCancelGeneration = () => {
        abortControllerRef.current?.abort();
    }

    const streamedRecipe = useMemo(() => {
        if(!streamedText) return null;
        try {
            return parse(streamedText) as DeepPartial<RecipeResponse>
        }
        catch {
            return null;
        }
    }, [streamedText]);

    useEffect(() => {
        console.log('recipe is:', recipe);
        console.log('streamed text:', streamedText);
        console.log('streamed recipe is:', streamedRecipe);
    }, [recipe, streamedText, streamedRecipe]);

    useEffect(() => {
        return () => {
            abortControllerRef.current?.abort();
            abortControllerRef.current = null;
        };
    }, []);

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
                        <div className="flex flex-row gap-1 justify-between">
                        <ButtonLink buttonText='Generate recipe' icon={<Sparkles/>} iconPosition='right' className='justify-center w-full' disabled={isGenerating}
                                    onClick={handleGenerateRecipe}/>
                            {isGenerating && <ButtonLink buttonText='' icon={<Square/>} className='justify-center'
                                                         onClick={handleCancelGeneration}/>}
                        </div>
                    </>
                )}
            </div>
            <div className="flex">
                <RecipeResult recipe={recipe ?? streamedRecipe ?? {}} image={image} isStreaming={isGenerating} />
            </div>
        </div>
    )
}