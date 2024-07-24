import { createStore } from 'zustand';
import { DataDrawerState } from './state';

export const dataDrawerState = createStore<DataDrawerState>((set) => ({
  isAddingNewVariable: false,
  setIsAddingNewVariable(isAddingNewVariable) {
    set(() => ({ isAddingNewVariable }));
  },
}));
