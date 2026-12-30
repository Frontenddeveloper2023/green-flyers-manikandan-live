import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import userReducer from "../slices/userSlice.js";
import { baseApi } from "../Redux/baseApi.js";

export const store = configureStore({
    reducer: {
        userData: userReducer,
        [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            // Allow Blob/File payloads inside certificate download/upload RTK hooks
            serializableCheck: {
                ignoredActions: [
                    `${baseApi.reducerPath}/executeQuery/fulfilled`,
                    `${baseApi.reducerPath}/executeMutation/pending`,
                    `${baseApi.reducerPath}/executeMutation/fulfilled`,
                ],
                ignoredPaths: [`${baseApi.reducerPath}.queries`],
            },
        }).concat(baseApi.middleware),
});

setupListeners(store.dispatch);
