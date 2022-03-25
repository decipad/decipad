import { ELEMENT_INPUT } from '@decipad/editor-types';
import { KeyboardHandler, PlatePlugin } from '@udecode/plate';

export type LeaveDirection = 'up' | 'down' | 'left' | 'right';

export type OnLeaveCallback = (direction: LeaveDirection) => void;

const onKeyDown =
  (onLeave: OnLeaveCallback): KeyboardHandler =>
  () =>
  (event) => {
    const direction =
      event.code === 'Enter' || event.key === 'ArrowDown'
        ? 'down'
        : event.key === 'ArrowUp'
        ? 'up'
        : event.key === 'ArrowLeft'
        ? 'left'
        : event.key === 'ArrowRight'
        ? 'right'
        : undefined;
    if (event.code === 'Enter') {
      event.stopPropagation();
    }
    if (direction) {
      onLeave(direction);
      return true;
    }
    return false;
  };

export const createOnLeavePlugin = (onLeave: OnLeaveCallback): PlatePlugin => ({
  key: 'ON_LEAVE_EXPRESSION_EDITOR_PLUGIN',
  type: ELEMENT_INPUT,
  handlers: {
    onKeyDown: onKeyDown(onLeave),
  },
});
