import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {ArrowLeft} from "lucide-react";
import type {SavedRecipe as SavedRecipeData} from "@ai-chef/shared";
import {recipesApi} from "../api/recipes.ts";
import {parseApiError} from "../helpers/errors.ts";
import {useSelector} from "../store/store.ts";
import {NotLoggedIn} from "../components/NotLoggedIn.tsx";
import {Spinner} from "../components/Spinner.tsx";
import {RecipeResult} from "../components/ingredients/RecipeResult.tsx";
import {AssistantWidget} from "../components/assistant/AssistantWidget.tsx";

type State =
    | {status: 'loading'}
    | {status: 'error'; message: string}
    | {status: 'ready'; data: SavedRecipeData};

export const SavedRecipe = () => {
    const {id} = useParams<{ id: string }>();
    const user = useSelector(state => state.user.user);
    const [state, setState] = useState<State>({status: 'loading'});

    useEffect(() => {
        if (!user || !id) return;
        const controller = new AbortController();
        setState({status: 'loading'});
        recipesApi.get(id, controller.signal)
            .then(data => setState({status: 'ready', data}))
            .catch(error => {
                if (controller.signal.aborted) return;
                setState({status: 'error', message: parseApiError(error).message});
            });
        return () => controller.abort();
    }, [user, id]);

    if (!user) return <NotLoggedIn/>;

    return (
        <div className="flex flex-col gap-2">
            <Link to="/recipes" className="flex w-fit items-center gap-1 text-sm text-neutral no-underline hover:text-text">
                <ArrowLeft size={16}/> My recipes
            </Link>

            {state.status === 'loading' && (
                <div className="flex justify-center py-16"><Spinner size="lg" label="Loading recipe" showLabel/></div>
            )}
            {state.status === 'error' && <p role="alert" className="py-16 text-center">{state.message}</p>}
            {state.status === 'ready' && (
                <>
                    <RecipeResult recipe={state.data.recipe} image={state.data.image} isStreaming={false}/>
                    <AssistantWidget key={state.data.id} context={{type: 'savedRecipe', id: state.data.id}}/>
                </>
            )}
        </div>
    );
};
