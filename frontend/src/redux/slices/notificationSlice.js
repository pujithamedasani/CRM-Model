import { createSlice } from '@reduxjs/toolkit';

const initialNotifications = [
  { title: 'HR Announcement', message: 'Annual performance reviews are starting next week. Please submit self-evaluations.', isRead: false },
  { title: 'Payroll Update', message: 'Your salary for July has been successfully credited to your account.', isRead: false },
  { title: 'Attendance Logged', message: 'You have been marked present for today. Work hours tracking started.', isRead: false },
  { title: 'Security Alert', message: 'New login detected from Windows 11 Chrome browser.', isRead: false }
];

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { items: initialNotifications, unreadCount: 4 },
  reducers: {
    addNotification: (state, action) => {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    markAllRead: (state) => {
      state.items.forEach(n => n.isRead = true);
      state.unreadCount = 0;
    },
    markAsRead: (state, action) => {
      const index = action.payload;
      if (state.items[index] && !state.items[index].isRead) {
        state.items[index].isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    setNotifications: (state, action) => {
      state.items = action.payload;
      state.unreadCount = action.payload.filter(n => !n.isRead).length;
    },
  },
});

export const { addNotification, markAllRead, markAsRead, setNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
