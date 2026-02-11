
import { User, UserProfile, GuestRecord, MealPlanDay } from '../types';

const KEYS = {
  USERS: 'feedme_users',
  CURRENT_USER: 'feedme_current_user',
  GUESTS: 'feedme_guests',
  MEAL_PLANS: 'feedme_meal_plans',
};

export const StorageService = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  saveUser: (user: User) => {
    const users = StorageService.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) users[index] = user;
    else users.push(user);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: User | null) => {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  },

  getGuests: (): GuestRecord[] => {
    const data = localStorage.getItem(KEYS.GUESTS);
    return data ? JSON.parse(data) : [];
  },

  saveGuests: (guests: GuestRecord[]) => {
    const existing = StorageService.getGuests();
    localStorage.setItem(KEYS.GUESTS, JSON.stringify([...existing, ...guests]));
  },

  getMealPlan: (userId: string): MealPlanDay[] | null => {
    const plans = localStorage.getItem(KEYS.MEAL_PLANS);
    const plansObj = plans ? JSON.parse(plans) : {};
    return plansObj[userId] || null;
  },

  saveMealPlan: (userId: string, plan: MealPlanDay[]) => {
    const plans = localStorage.getItem(KEYS.MEAL_PLANS);
    const plansObj = plans ? JSON.parse(plans) : {};
    plansObj[userId] = plan;
    localStorage.setItem(KEYS.MEAL_PLANS, JSON.stringify(plansObj));
  }
};
