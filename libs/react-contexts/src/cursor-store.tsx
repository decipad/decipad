import { createStore } from '@udecode/plate-common';
import { BaseSelection } from 'slate';
import { Session } from 'next-auth';
import { OpaqueColor } from '@decipad/utils';

export type CursorData = {
  color?: OpaqueColor;
  style: {
    backgroundColor: string;
    width: number;
  };
};

export type UserCursorData = Session & CursorData;

export type CursorState<TCursorData extends CursorData = CursorData> = {
  key: string | number;
  selection: NonNullable<BaseSelection>;
  data: TCursorData;
};

export type UserCursorState = CursorState<UserCursorData>;

export const cursorStore = createStore('cursor')({
  userCursors: [] as UserCursorState[],
  dragCursor: null as CursorState | null,
}).extendActions((set) => ({
  resetDragCursor() {
    set.dragCursor(null);
  },
}));
