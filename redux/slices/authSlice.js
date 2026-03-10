import { createSlice } from '@reduxjs/toolkit';
import { mockEmployees } from '@/data/mockData';

const initialState = {
  currentUser: mockEmployees[0],
  role: 'manager',
  isAuthenticated: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.currentUser = action.payload;
    },
    setRole: (state, action) => {
      state.role = action.payload;
    },
    logout: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
    },
    login: (state, action) => {
      state.currentUser = action.payload;
      state.isAuthenticated = true;
    },
  },
});

export const { setUser, setRole, logout, login } = authSlice.actions;

export default authSlice.reducer;
