import { RemoteComputer, Program } from '@decipad/remote-computer';
import { AnyElement, MyEditor } from '@decipad/editor-types';
import { PromiseOrType } from '@decipad/utils';

export type InteractiveLanguageElement = {
  getParsedBlockFromElement?: (
    editor: MyEditor,
    computer: RemoteComputer,
    element: AnyElement
  ) => PromiseOrType<Program>;
  type: string | string[];
  isStructural?: boolean;
};
