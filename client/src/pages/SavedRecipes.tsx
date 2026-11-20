import {useCallback, useEffect, useState} from "react";
import type {SavedRecipeSummary} from "@ai-chef/shared";
import {recipesApi} from "../api/recipes.ts";
import {parseApiError} from "../helpers/errors.ts";
import {useSelector} from "../store/store.ts";
import {NotLoggedIn} from "../components/NotLoggedIn.tsx";
import {Spinner} from "../components/Spinner.tsx";
import {ButtonLink} from "../components/ButtonLink.tsx";
import {RecipePreview} from "../components/recipes/RecipePreview.tsx";
import {accumulateFilterOptions, toDisplayNutrition} from "../helpers/accumulateObject.ts";
import {EMPTY_SELECTED, FilterSidebar} from "../components/FilterSidebar.tsx";
import type {AccumulatedFilterOptions, Selected} from "@ai-chef/shared";
import {useDebounce} from "../hooks/useDebounce.ts";
import {NutritionsShow, type NutritionSwitcher} from "../components/ingredients/NutritionsShow.tsx";

type State =
    | {status: 'loading'}
    | {status: 'error'; message: string}
    | {status: 'ready'; recipes: SavedRecipeSummary[]};

export const SavedRecipes = () => {
    const user = useSelector(state => state.user.user);
    const [state, setState] = useState<State>({status: 'loading'});
    const [attempt, setAttempt] = useState(0);
    const [accumulatedOptions, setAccumulatedOptions] = useState<AccumulatedFilterOptions | null>(null)
    const [selected, setSelected] = useState<Selected>(EMPTY_SELECTED);
    const debouncedSelected = useDebounce(selected, 300);
    const [nutritionMode, setNutritionMode] = useState<NutritionSwitcher>('total');


    const retry = useCallback(() => {
        setState({status: 'loading'});
        setAttempt(n => n + 1);
    }, []);

    useEffect(() => {
        recipesApi.getRecipesPreferences()
            .then((res) => setAccumulatedOptions(accumulateFilterOptions(res)));
    }, [])

    useEffect(() => {
        if (!user) return;
        const controller = new AbortController();
        recipesApi.list(controller.signal)
            .then(recipes => setState({status: 'ready', recipes}))
            .catch(error => {
                if (controller.signal.aborted) return;
                setState({status: 'error', message: parseApiError(error).message});
            });
        return () => controller.abort();
    }, [user, attempt]);

    useEffect(() => {
        const controller = new AbortController();
        recipesApi.listFiltered(debouncedSelected, controller.signal)
            .then(recipes => setState({status: 'ready', recipes}))
            .catch(error => {
                if (controller.signal.aborted) return;
                setState({status: 'error', message: parseApiError(error).message});
            });
        return () => controller.abort();
    }, [debouncedSelected]);

    const recipesWithMode = state.status === 'ready'
        ? state.recipes.map(recipe => ({
            ...recipe,
            estimatedNutrition: toDisplayNutrition(
                recipe.estimatedNutrition,
                recipe.servings,
                recipe.totalWeightG,
                nutritionMode
            )
        }))
        : [];

    if (!user) return <NotLoggedIn/>;
    if (state.status === 'loading') {
        return <div className="flex justify-center py-16"><Spinner size="lg" label="Loading your recipes" showLabel/></div>;
    }

    if (state.status === 'error') {
        return (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
                <p role="alert">{state.message}</p>
                <ButtonLink buttonText="Try again" onClick={retry}/>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <FilterSidebar filterOptions={accumulatedOptions} selected={selected} onChange={setSelected} />
            {state.status === 'ready' && <NutritionsShow value={nutritionMode} onChange={setNutritionMode}/>}

            <h1 className="text-2xl font-bold">My recipes</h1>

            {state.recipes.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-16 text-center">
                    <p className="text-neutral">You haven't saved any recipes yet.</p>
                    <ButtonLink buttonText="Cook something" buttonLink="/cooking" className="w-full max-w-xs justify-center"/>
                </div>
            ) : (
                <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {recipesWithMode.map(recipe => (
                        <li key={recipe.id}><RecipePreview recipe={recipe}/></li>
                    ))}
                </ul>
            )}
        </div>
    );
};
