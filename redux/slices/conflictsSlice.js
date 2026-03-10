import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  conflicts: [],
};

const conflictsSlice = createSlice({
  name: 'conflicts',
  initialState,
  reducers: {
    setConflicts: (state, action) => {
      state.conflicts = action.payload;
    },
    addConflict: (state, action) => {
      const exists = state.conflicts.some((c) => c.id === action.payload.id);
      if (!exists) {
        state.conflicts.push(action.payload);
      }
    },
    removeConflict: (state, action) => {
      state.conflicts = state.conflicts.filter((c) => c.id !== action.payload);
    },
    clearConflicts: (state) => {
      state.conflicts = [];
    },
  },
});

export const {
  setConflicts,
  addConflict,
  removeConflict,
  clearConflicts,
} = conflictsSlice.actions;

export default conflictsSlice.reducer;
