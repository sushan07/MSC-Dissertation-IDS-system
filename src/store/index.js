import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Auth
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null, dataset: null, colabResults: null, liveAlerts: [] }),

  // Dataset
  dataset: null,
  setDataset: (data) => set({ dataset: data }),

  // Colab JSON results (uploaded from sushan_colab_simple.ipynb)
  colabResults: null,
  setColabResults: (results) => set({ colabResults: results }),
  clearColabResults: () => set({ colabResults: null }),

  // Live alerts
  liveAlerts: [],
  addAlert: (alert) => set(s => ({ liveAlerts: [alert, ...s.liveAlerts].slice(0, 500) })),
  clearAlerts: () => set({ liveAlerts: [] }),

  // UI
  sidebarOpen: true,
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  activePage: 'dashboard',
  setPage: (page) => set({ activePage: page }),

  // Notifications
  notifications: [],
  addNotification: (n) => set(s => ({ notifications: [{ ...n, id: Date.now() }, ...s.notifications].slice(0, 20) })),
  clearNotification: (id) => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })),
}))

// Auth roles
export const ROLES = {
  admin:    { label: 'System Administrator', color: '#f97316', perms: ['all'] },
  engineer: { label: 'Software Engineer',    color: '#3b82f6', perms: ['view','analyze','configure'] },
  analyst:  { label: 'Security Analyst',     color: '#a855f7', perms: ['view','analyze'] },
}

export const DEMO_USERS = [
  { id:1, email:'susan.karki@lightids.city',      password:'Susan@2024',  role:'admin',    name:'Susan Karki',      avatar:'👩‍💻' },
  { id:2, email:'suraj.pandey@lightids.city',     password:'Suraj@2024',  role:'engineer', name:'Suraj Pandey',     avatar:'👨‍💻' },
  { id:3, email:'rohan.bishwokrma@lightids.city', password:'Rohan@2024',  role:'analyst',  name:'Rohan Bishwokrma', avatar:'👨‍🔬' },
]
