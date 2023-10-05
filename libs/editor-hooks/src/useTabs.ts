import {
  ControllerProvider,
  useTabs as _useTabs,
} from '@decipad/notebook-tabs';
import { useContext } from 'react';
/**
 * Wrapper for `useTabs` in `notebook-tabs`, so you don't need to
 * provide a controller.
 */
export const useTabs = () => {
  const controller = useContext(ControllerProvider);
  if (!controller) {
    throw new Error('`useTabs` should only be used inside editor components.');
  }

  return _useTabs(controller);
};
