import {AddIngredient} from "./AddIngredient.tsx";
import {
    recipeRequestSchema,
    type Ingredient,
    type Preferences,
    type RecipePreview,
    type RecipePreviewWithImage,
    type RecipeResponse
} from "@ai-chef/shared";
import {useEffect, useMemo, useRef, useState} from "react";
import {IngredientLabel} from "./IngredientLabel.tsx";
import {ArrowLeft, Bookmark, Check, Loader2, Sparkles, Square} from "lucide-react";
import {isAxiosError} from "axios";
import {parseApiError} from "../../helpers/errors.ts";
import {RecipePreviewSlider} from "./RecipePreviewSlider.tsx";
import {AssistantWidget} from "../assistant/AssistantWidget.tsx";
import {ButtonLink} from "../ButtonLink.tsx";
import {RecipePreferences} from "./RecipePreferences.tsx";
import {recipeGeneratorApi} from "../../api/recipe-generator.ts";
import {parse} from "partial-json";
import type {DeepPartial, UnsplashImageResponse} from "@ai-chef/shared";
import {RecipeResult} from "./RecipeResult.tsx";
import {
    AMBITION_OPTIONS, CUISINE_OPTIONS, DIET_OPTIONS, MEAL_TYPE_OPTIONS, EXTRA_INGREDIENTS_OPTIONS, labelsOf,
} from "./preferenceOptions.ts";

const toErrorMessage = (error: unknown, fallback: string): string => {
    if (isAxiosError(error)) return parseApiError(error).message;
    return error instanceof Error ? error.message : fallback;
};

const ChosenRow =({label, values}: { label: string; values: string[] }) => {
    if (values.length === 0) return null;
    return (
        <div className="flex flex-row flex-wrap items-center gap-1 text-sm">
            <span className="opacity-60">{label}:</span>
            {values.map(value => (
                <span key={value} className="px-2 py-0.5 rounded-full border border-neutral">{value}</span>
            ))}
        </div>
    );
}

export const ResultIngredients = () => {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);
    const [preferences, setPreferences] = useState<Partial<Preferences>>({});
    const [recipe, setRecipe] = useState<RecipeResponse | null>(null);
    const [streamedText, setStreamedText] = useState<string>('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [image, setImage] = useState<UnsplashImageResponse | null>(null);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const [saveError, setSaveError] = useState<string | null>(null);
    const [previews, setPreviews] = useState<RecipePreviewWithImage[] | null>(null);
    const [isLoadingPreviews, setIsLoadingPreviews] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const isBusy = isGenerating || isLoadingPreviews;
    const showResult = Boolean(recipe) || isGenerating;

    const resetResult = () => {
        setRecipe(null);
        setStreamedText('');
        setImage(null);
        setSaveStatus('idle');
        setSaveError(null);
        setError(null);
    };


    const invalidatePreviews = () => {
        if (isLoadingPreviews) abortControllerRef.current?.abort();
        setPreviews(null);
    };
    const handlePreferencesChange = (value: Partial<Preferences>) => {
        invalidatePreviews();
        setPreferences(value);
    };

    const handleAddIngredient = (newIngredient: Ingredient) => {
        invalidatePreviews();
        setIngredients(prev => [...prev, newIngredient]);
    }
    const handleRemoveIngredient = (id: string) => {
        invalidatePreviews();
        setIngredients(prev => prev.filter(item => item.id !== id));
    }

    const handleSuggestRecipes = async () => {
        if (isBusy) return;
        const result = recipeRequestSchema.safeParse({ingredients, preferences});
        if (!result.success) {
            console.error(result.error);
            return;
        }

        setIsLoadingPreviews(true);
        setError(null);
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
            setPreviews(await recipeGeneratorApi.previews(result.data, controller.signal));
        } catch (err) {
            if (controller.signal.aborted) return;
            console.error('Previews failed:', err);
            setError(toErrorMessage(err, 'Could not get recipe suggestions, try again'));
        } finally {
            setIsLoadingPreviews(false);
            if (abortControllerRef.current === controller)
                abortControllerRef.current = null;
        }
    };

    const handleBackToSuggestions = () => {
        if (isGenerating) return;
        resetResult();
    };

    const handleGenerateRecipe = async (preview?: RecipePreview) => {
        if (isBusy) return;
        const result = recipeRequestSchema.safeParse({
            ingredients,
            preferences,
            recipePreview: preview,
        });

        if (!result.success) {
            console.error(result.error);
            return;
        }

        setIsGenerating(true);
        resetResult();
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

        } catch (err) {
            if (controller.signal.aborted) {
                console.log('Generation cancelled');
                return;
            }
            console.error('Recipe generation failed:', err);
            setError(toErrorMessage(err, 'Recipe generation failed, try again'));
        } finally {
            setIsGenerating(false);
            if (abortControllerRef.current === controller)
                abortControllerRef.current = null;
        }
    };

    const handleSaveRecipe = async () => {
        if (!recipe || saveStatus === 'saving' || saveStatus === 'saved') return;
        setSaveStatus('saving');
        setSaveError(null);
        try {
            await recipeGeneratorApi.save({
                recipeRequest: {ingredients, preferences},
                recipeResponse: recipe,
                image,
            });
            setSaveStatus('saved');
        } catch (error) {
            setSaveStatus('error');
            setSaveError(
                isAxiosError(error) && error.response?.status === 401
                    ? 'Log in to save recipes'
                    : 'Could not save the recipe, try again',
            );
        }
    };

    const handleCancelGeneration = () => {
        abortControllerRef.current?.abort();
    }

    const streamedRecipe = useMemo(() => {
        if (!streamedText) return null;
        try {
            return parse(streamedText) as DeepPartial<RecipeResponse>
        } catch {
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
            {!showResult && (
                <>
                    <div className="flex flex-col gap-2">
                        <span>Add an ingredient</span>
                        <AddIngredient onIngredientAdd={handleAddIngredient}/>
                    </div>
                    <RecipePreferences value={preferences} onChange={handlePreferencesChange}/>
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
                                {error && <span role="alert" className="text-sm text-red-400 text-center">{error}</span>}
                                <div className="flex flex-row gap-1 justify-between">
                                    <ButtonLink buttonText={isLoadingPreviews ? 'Thinking...' : previews ? 'New suggestions' : 'Suggest recipes'}
                                                icon={isLoadingPreviews ? <Loader2 className="animate-spin"/> : <Sparkles/>}
                                                iconPosition='right'
                                                className='justify-center w-full' disabled={isBusy}
                                                onClick={handleSuggestRecipes}/>
                                    {isLoadingPreviews && <ButtonLink buttonText='' icon={<Square/>} className='justify-center'
                                                                      onClick={handleCancelGeneration}/>}
                                </div>
                                <ButtonLink buttonText='Skip suggestions, generate right away'
                                            className='justify-center w-full text-sm' disabled={isBusy}
                                            onClick={() => handleGenerateRecipe()}/>
                                {previews && (
                                    <div className="flex flex-col gap-2 pt-2">
                                        <RecipePreviewSlider previews={previews} disabled={isBusy} onChoose={handleGenerateRecipe}/>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </>
            )}

            {showResult && (
                <div className="flex flex-col gap-2 p-3 m-3 border border-neutral rounded-xl">
                    <ChosenRow label="Ingredients" values={ingredients.map(i => i.name)}/>
                    <ChosenRow label="Cuisine" values={labelsOf(CUISINE_OPTIONS, preferences.cuisine ?? [])}/>
                    <ChosenRow label="Meal" values={labelsOf(MEAL_TYPE_OPTIONS, preferences.mealType ?? [])}/>
                    <ChosenRow label="Diet"
                               values={preferences.diet && preferences.diet !== 'none'
                                   ? labelsOf(DIET_OPTIONS, [preferences.diet]) : []}/>
                    <ChosenRow label="Servings"
                               values={preferences.servings ? [String(preferences.servings)] : []}/>
                    <ChosenRow label="Max time"
                               values={preferences.maxTimeMinutes ? [`${preferences.maxTimeMinutes} min`] : []}/>
                    <ChosenRow label="Effort"
                               values={preferences.ambition ? labelsOf(AMBITION_OPTIONS, [preferences.ambition]) : []}/>
                    <ChosenRow label="Extras"
                               values={preferences.allowExtraIngredients
                                   ? labelsOf(EXTRA_INGREDIENTS_OPTIONS, [preferences.allowExtraIngredients]) : []}/>
                    <ChosenRow label="Excluded" values={preferences.excluded ?? []}/>
                    <ChosenRow label="Spices" values={preferences.spices ?? []}/>
                    <div className="flex flex-row gap-1 pt-2">
                        {isGenerating ? (
                            <ButtonLink buttonText='Stop' icon={<Square size={16}/>} iconPosition='left'
                                        className='justify-center w-full' onClick={handleCancelGeneration}/>
                        ) : previews ? (
                            <ButtonLink buttonText='Back to suggestions' icon={<ArrowLeft size={16}/>} iconPosition='left'
                                        className='justify-center w-full' onClick={handleBackToSuggestions}/>
                        ) : (
                            <ButtonLink buttonText='Start over' icon={<ArrowLeft size={16}/>} iconPosition='left'
                                        className='justify-center w-full' onClick={handleBackToSuggestions}/>
                        )}
                    </div>
                </div>
                )}

            <div className="flex">
                <RecipeResult recipe={recipe ?? streamedRecipe ?? {}} image={image} isStreaming={isGenerating}/>
            </div>

            {recipe && !isGenerating && (
                <AssistantWidget context={{type: 'generatedRecipe', recipe}}/>
            )}

            {recipe && !isGenerating && (
                <div className="flex flex-col gap-2 p-3">
                    <ButtonLink
                        buttonText={
                            saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Save recipe'
                        }
                        icon={saveStatus === 'saved' ? <Check/> : saveStatus === 'saving' ? <Loader2 className="animate-spin"/> : <Bookmark/>}
                        iconPosition='right'
                        className='justify-center w-full'
                        disabled={saveStatus === 'saving' || saveStatus === 'saved'}
                        onClick={handleSaveRecipe}
                    />
                    {saveError && <span role="alert" className="text-sm text-red-400 text-center">{saveError}</span>}
                </div>
            )}
        </div>
    )
}