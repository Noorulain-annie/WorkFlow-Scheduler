import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  leaves: [],
  filters: {
    status: 'all',
    searchText: '',
  },
};

const leavesSlice = createSlice({
  name: 'leaves',
  initialState,
  reducers: {
    setLeaves: (state, action) => {
      state.leaves = action.payload;
    },
    addLeaveRequest: (state, action) => {
      state.leaves.push(action.payload);
    },
    approveLeave: (state, action) => {
      const leave = state.leaves.find((l) => l.id === action.payload);
      if (leave) {
        leave.status = 'approved';
      }
    },
    rejectLeave: (state, action) => {
      const leave = state.leaves.find((l) => l.id === action.payload);
      if (leave) {
        leave.status = 'rejected';
      }
    },
    updateLeaveStatus: (state, action) => {
      const leave = state.leaves.find((l) => l.id === action.payload.id);
      if (leave) {
        leave.status = action.payload.status;
      }
    },
    setLeaveFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
});

export const {
  setLeaves,
  addLeaveRequest,
  approveLeave,
  rejectLeave,
  updateLeaveStatus,
  setLeaveFilters,
} = leavesSlice.actions;

export default leavesSlice.reducer;
