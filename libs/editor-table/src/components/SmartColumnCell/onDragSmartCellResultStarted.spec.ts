import { beforeEach } from 'vitest';
import { expect, describe, it } from 'vitest';
import { vi } from 'vitest';
import type React from 'react';
import { DeciNumber } from '@decipad/number';
import { dndPreviewActions } from '@decipad/react-contexts';
import {
  DRAG_SMART_CELL_RESULT,
  onDragSmartCellResultStarted,
} from './onDragSmartCellResultStarted';

vi.mock('@udecode/plate-common', async (requireActual) => ({
  ...((await requireActual()) as object),
  findNodePath: () => [],
  getNodeString: () => '',
}));

describe('onDragSmartCellResultStarted', () => {
  let editor: any;
  let previewRef: any;
  let dragEvent: React.DragEvent;
  let result: any;

  beforeEach(() => {
    previewRef = {
      current: { firstChild: { innerHTML: '2 + 2' } },
    };
    editor = {
      dragging: null,
      previewRef,
      setFragmentData: vi.fn(),
    };
    dragEvent = {
      dataTransfer: {
        setData: vi.fn(),
        setDragImage: vi.fn(),
      },
    } as any;
    result = {
      type: {
        kind: 'number',
      },
      value: new DeciNumber('2'),
    };
  });

  it('should set editor.dragging to "smart-ref"', () => {
    onDragSmartCellResultStarted(editor)({ expression: '', result })(dragEvent);
    expect(editor.dragging).toBe(DRAG_SMART_CELL_RESULT);
  });

  it('should call dndPreviewActions.previewText if element is present', () => {
    dndPreviewActions.previewText = vi.fn();

    const dragStartSmartRef = onDragSmartCellResultStarted(editor);
    dragStartSmartRef({
      expression: '2 + 2',
      result,
    })(dragEvent);

    expect(dndPreviewActions.previewText).toHaveBeenCalledWith('2');
  });
});
