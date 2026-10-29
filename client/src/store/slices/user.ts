import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    user: typeof window !== 'undefined'
        ? (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null)
        : null,
}

const userSlice = createSlice({
    name:'user',
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
        logout: (state) => {
            state.user = null;
        }
    }
});

export default userSlice.reducer;
