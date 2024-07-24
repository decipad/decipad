import { create } from 'zustand';
import { DataDrawerState } from './state';

export const dataDrawerState = create<DataDrawerState>(() => ({
  isAddingNewVariable: false,
}));
