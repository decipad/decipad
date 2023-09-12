import { Computer, Program } from '@decipad/computer';
import { MainEditor, MyElement } from '@decipad/editor-types';
import { PromiseOrType } from '@decipad/utils';

export type InteractiveLanguageElement = {
  getParsedBlockFromElement?: (
    editor: MainEditor,
    computer: Computer,
    element: MyElement
  ) => PromiseOrType<Program>;
  type: string | string[];
  isStructural?: boolean;
};
