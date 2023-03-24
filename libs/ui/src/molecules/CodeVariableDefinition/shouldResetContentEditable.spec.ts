import { createTPlateEditor } from '@decipad/editor-types';
import * as plate from '@udecode/plate';
import { shouldResetContentEditable } from './CodeVariableDefinition';

jest.mock('@udecode/plate', () => ({
  __esModule: true,
  ...jest.requireActual('@udecode/plate'),
}));

describe('shouldResetContentEditable', () => {
  const editor = createTPlateEditor();

  it('returns true if contentEditable is false and someNode is true', () => {
    jest.spyOn(plate, 'someNode').mockReturnValue(true);

    const result = shouldResetContentEditable(editor, 'node-id', false);
    expect(result).toBe(true);
  });

  it('returns null if contentEditable is false and someNode is false', () => {
    jest.spyOn(plate, 'someNode').mockReturnValue(false);

    const result = shouldResetContentEditable(editor, 'node-id', false);
    expect(result).toBe(null);
  });

  it('returns null if contentEditable is true and someNode is true', () => {
    jest.spyOn(plate, 'someNode').mockReturnValue(true);

    const result = shouldResetContentEditable(editor, 'node-id', true);
    expect(result).toBe(null);
  });

  it('returns false if contentEditable is true and someNode is false', () => {
    jest.spyOn(plate, 'someNode').mockReturnValue(false);

    const result = shouldResetContentEditable(editor, 'node-id', true);
    expect(result).toBe(false);
  });
});
