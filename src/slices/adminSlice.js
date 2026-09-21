import { createSlice } from "@reduxjs/toolkit";

const adminSlice = createSlice({
    name: "auth",
    initialState: {
        isAuthenticated: false,
        admin: null,
        loading: true,
    },
    reducers: {
        setAuth(state, action) {
            state.isAuthenticated = true;
            state.admin = action.payload;
            state.loading = false;
        },
        clearAuth(state) {
            state.isAuthenticated = false;
            state.admin = null;
            state.loading = false;
        },
        stopLoading(state) {
            state.loading = false;
        },
    },
});

export const { setAuth, clearAuth, stopLoading } = adminSlice.actions;
export default adminSlice.reducer;
