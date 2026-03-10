import { configureStore } from '@reduxjs/toolkit';
import shiftsReducer from './slices/shiftsSlice';
import employeesReducer from './slices/employeesSlice';
import leavesReducer from './slices/leavesSlice';
import conflictsReducer from './slices/conflictsSlice';
import authReducer from './slices/authSlice';
import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    shifts: shiftsReducer,
    employees: employeesReducer,
    leaves: leavesReducer,
    conflicts: conflictsReducer,
    auth: authReducer,
    notifications: notificationsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['notifications/setNotifications'],
        ignoredPaths: ['notifications.notifications'],
      },
    }),
});
