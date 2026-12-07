import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Auth_Storage_Keys, getAccessToken } from "@/features/auth/api/token";

interface User {
  id: string;
  name: string;
  role: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthendicated: boolean;
}

const getSavedUser = (): User | null => {
  try {
    const saved = localStorage.getItem(Auth_Storage_Keys.USER);
    return saved ? JSON.parse(saved) : null ;
  } catch {
    return null;
  }
}

const savedToken = getAccessToken();
const savedUser = getSavedUser();

const initialState: AuthState = {
  user: savedUser,
  token: savedToken,
  isAuthendicated: Boolean(savedToken),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser:(state, action: PayloadAction<User>)=> {
      state.user = action.payload;
      state.isAuthendicated = true;
    },

    clearUser:(state)=> {
      state.user = null;
      state.token = null;
      state.isAuthendicated = false;
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;

export default authSlice.reducer;