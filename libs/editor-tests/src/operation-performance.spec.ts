import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { createEditor } from './utils/createEditor';

describe('editor operation performance', () => {
  it('performs when typing on a big document', () => {
    const editor = createEditor('use-of-funds');
    expect(editor.children[2].type).toBe(ELEMENT_PARAGRAPH);
  });
});
