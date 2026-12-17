import { defineStore } from 'pinia';
import api from '../api';

export const useUserStore = defineStore('user', {
  state: () => ({
    id: null,
    isAdmin: false,
  }),
  actions: {
    async loadUser() {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const { data } = await api.get('/users/details');
        this.id = data.user._id;
        this.isAdmin = data.user.isAdmin === true;
      } catch (err) {
        this.logout();
      }
    },
    setUser(user) {
      this.id = user._id;
      this.isAdmin = user.isAdmin === true;
    },
    logout() {
      localStorage.removeItem('token');
      this.id = null;
      this.isAdmin = false;
    },
  },
});
