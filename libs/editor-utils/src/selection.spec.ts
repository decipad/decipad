import { beforeEach } from 'vitest';
import { toEqual } from 'vitest';
import { expect, describe, it } from 'vitest';
import { describe, it, expect, beforeEach } from 'vitest';
import type { TEditor } from '@udecode/plate-common';
import { createPlateEditor } from '@udecode/plate-common';
import type { Point } from 'slate';
import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import {
  getPathContainingSelection,
  requireCollapsedSelection,
} from './selection';

let editor: TEditor;
beforeEach(() => {
  editor = createPlateEditor();
  editor.children = [{ type: ELEMENT_PARAGRAPH, children: [{ text: 'text' }] }];
});

describe('requireCollapsedSelection', () => {
  it('returns the point for a collapsed selection', () => {
    editor.selection = {
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 0 },
    };
    expect(requireCollapsedSelection(editor)).toEqual({
      path: [0, 0],
      offset: 0,
    } as Point);
  });
  it('throws for no selection', () => {
    editor.selection = null;
    expect(() => requireCollapsedSelection(editor)).toThrow(/no select/i);
  });
  it('throws for an expanded selection', () => {
    editor.selection = {
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 1 },
    };
    expect(() => requireCollapsedSelection(editor)).toThrow(/expand/i);
  });
});

describe('getPathContainingSelection', () => {
  it('returns null if there is no selection', () => {
    expect(getPathContainingSelection(editor)).toBe(null);
  });
  it('returns the node path for a single-node selection', () => {
    editor.selection = {
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 1 },
    };
    expect(getPathContainingSelection(editor)).toEqual([0, 0]);
  });
  it('finds the closest common ancestor for a cross-node selection', () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'text' }] },
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'text' }] },
    ];
    editor.selection = {
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [1, 0], offset: 1 },
    };
    expect(getPathContainingSelection(editor)).toEqual([]);
  });
});
