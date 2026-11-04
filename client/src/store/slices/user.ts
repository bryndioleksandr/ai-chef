import {createSlice, type PayloadAction} from '@reduxjs/toolkit'
import type {User} from '../../api/auth.ts'

interface UserState {
    user: User | null;
}

const loadUser = (): User | null => {
    try {
        const raw = localStorage.getItem('user');
        return raw ? (JSON.parse(raw) as User) : null;
    } catch {
        return null; // corrupted JSON or storage unavailable
    }
};

const initialState: UserState = {
    user: loadUser(),
}

const userSlice = createSlice({
    name:'user',
    initialState,
    reducers: {
        setUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
        },
        logout: (state) => {
            state.user = null;
        }
    }
});

export const { setUser, logout } = userSlice.actions;
export default userSlice.reducer;
