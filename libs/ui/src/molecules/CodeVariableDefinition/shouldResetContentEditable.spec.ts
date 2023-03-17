import { createTPlateEditor } from '@decipad/editor-types';
import * as plate from '@udecode/plate';
import { shouldResetContentEditable } from './CodeVariableDefinition';

jest.mock('@udecode/plate', () => ({
  __esModule: true,
  ...jest.requireActual('@udecode/plate'),
}));

describe('shouldResetContentEditable', () => {
  const editor = createTPlateEditor();

  it('returns undefined if contentEditable is false', () => {
    const result = shouldResetContentEditable(editor, 'node-id', false);
    expect(result).toBeFalsy();
  });

  it('returns false if id matches and contentEditable is true', () => {
    jest.spyOn(plate, 'someNode').mockReturnValue(true);

    const result = shouldResetContentEditable(editor, 'node-id', true);
    expect(result).toBe(false);
  });

  it('returns true if id does not match and contentEditable is true', () => {
    jest.spyOn(plate, 'someNode').mockReturnValue(false);

    const result = shouldResetContentEditable(editor, 'node-id', true);
    expect(result).toBe(true);
  });
});
