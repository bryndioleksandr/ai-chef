import { configureStore } from '@reduxjs/toolkit';
import {
    useDispatch as useDispatchRedux,
    useSelector as useSelectorRedux,
} from 'react-redux';

import rootReducer from './slices';

const store = configureStore({
    reducer: rootReducer,
});

let prevUser = store.getState().user.user;

store.subscribe(() => {
    const currentUser = store.getState().user.user;
    if (currentUser === prevUser) return;
    prevUser = currentUser;

    try {
        if (currentUser) localStorage.setItem('user', JSON.stringify(currentUser));
        else localStorage.removeItem('user');
    } catch {
        // storage can be blocked/full (private mode etc.) - app must still work
    }
});

export type AppStore = typeof store;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useDispatch = useDispatchRedux.withTypes<AppDispatch>();
export const useSelector = useSelectorRedux.withTypes<RootState>();

export default store;