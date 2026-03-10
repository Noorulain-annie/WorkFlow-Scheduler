import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  shifts: [],
  selectedShift: null,
  filters: {
    date: null,
    employeeId: null,
    shiftType: null,
    department: null,
  },
};

const shiftsSlice = createSlice({
  name: 'shifts',
  initialState,
  reducers: {
    setShifts: (state, action) => {
      state.shifts = action.payload;
    },
    addShift: (state, action) => {
      state.shifts.push(action.payload);
    },
    updateShift: (state, action) => {
      const index = state.shifts.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.shifts[index] = action.payload;
      }
    },
    deleteShift: (state, action) => {
      state.shifts = state.shifts.filter((s) => s.id !== action.payload);
    },
    setSelectedShift: (state, action) => {
      state.selectedShift = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
});

export const {
  setShifts,
  addShift,
  updateShift,
  deleteShift,
  setSelectedShift,
  setFilters,
} = shiftsSlice.actions;

export default shiftsSlice.reducer;
