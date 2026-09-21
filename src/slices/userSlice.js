import { createSlice } from "@reduxjs/toolkit";

// ✅ NO localStorage or sessionStorage - using HttpOnly cookies + Redux only
const defaultUser = {
  userId: "",
  name: "",
  email: "",
  profilePic: "",
  created: null,
  lastModified: null,
  isLoggedIn: false,
  offsetCredit: 0,
  restoring: true,
};

const initialState = defaultUser;

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // restore lifecycle
    restoreStart: (state) => {
      state.restoring = true;
    },
    restoreFinish: (state) => {
      state.restoring = false;
    },

    // -------------------------------------------------------
    // LOGIN
    // -------------------------------------------------------
    login: (state, action) => {
      const { userId, name, email, profilePic, created, offsetCredit, lastModified } = action.payload;

      state.userId = userId;
      state.name = name;
      state.email = email;
      state.profilePic = profilePic;
      state.created = created;
      state.lastModified = lastModified || null;
      state.isLoggedIn = true;
      state.offsetCredit = offsetCredit;
      // ✅ No storage needed - HttpOnly cookie handles persistence
    },

    // -------------------------------------------------------
    // LOGOUT
    // -------------------------------------------------------
    logout: (state) => {
      // ✅ Reset to default - no storage cleanup needed (using HttpOnly cookies)
      Object.assign(state, defaultUser);
      state.restoring = false;
    },

    // -------------------------------------------------------
    // UPDATE PROFILE
    // -------------------------------------------------------
    updateProfile: (state, action) => {
      const { name, profilePic, lastModified } = action.payload;

      state.name = name;
      state.profilePic = profilePic || "";
      state.lastModified = lastModified;
      // ✅ No storage needed - HttpOnly cookie handles persistence
    },
  },
});

export const { login, logout, updateProfile, restoreStart, restoreFinish } = userSlice.actions;
export default userSlice.reducer;
