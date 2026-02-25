import { Client } from '../types';

const STORAGE_KEY = 'app_data';

interface AppData {
  clients: Client[];
  categories: string[];
}

export const storage = {
  getData(): AppData {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading data from localStorage:', error);
    }
    return { clients: [], categories: [] };
  },

  saveData(data: AppData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data to localStorage:', error);
    }
  },

  clearData(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing data from localStorage:', error);
    }
  }
};
