import { Computer } from '@decipad/computer-interfaces';
import { ImportElementSource, MyEditor } from '@decipad/editor-types';
import { PromiseOrType } from '@decipad/utils';
import { Path } from 'slate';

export type GetAvailableIdentifier = (
  prefix: string,
  start?: number
) => PromiseOrType<string>;

export interface InsertLiveConnectionProps {
  readonly computer: Computer;
  readonly editor: MyEditor;
  readonly source?: ImportElementSource;
  readonly fileName?: string;
  readonly url?: string;
  readonly identifyIslands?: boolean;
  readonly path?: Path;
}
