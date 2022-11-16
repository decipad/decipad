import { MyEditor } from '@decipad/editor-types';

export type SubEditor = MyEditor & {
  /** Idempotently destroy editor. */
  destroy: () => void;
};
