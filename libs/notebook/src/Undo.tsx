import { FC } from 'react';
import { useUndo } from './useUndo';

export const Undo: FC = () => {
  useUndo();
  return null;
};
