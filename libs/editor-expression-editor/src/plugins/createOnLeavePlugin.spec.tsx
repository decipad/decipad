import { KeyboardEvent } from 'react';
import { createPlateEditor, PlatePlugin } from '@udecode/plate';
import { createOnLeavePlugin } from '.';

type StrictPlugin = PlatePlugin & {
  type: string;
  options: NonNullable<PlatePlugin['options']>;
  inject: NonNullable<PlatePlugin['inject']>;
  editor: NonNullable<PlatePlugin['editor']>;
};

describe('createOnLeavePlugin', () => {
  let plugin: StrictPlugin;
  let onLeave: (() => void) | undefined;
  beforeEach(() => {
    plugin = createOnLeavePlugin(() => {
      if (onLeave) {
        onLeave();
      }
    }) as StrictPlugin;
  });

  it('does not call on leave callback if any key other than Enter is pressed', () => {
    let onLeaveCalls = 0;
    onLeave = () => {
      onLeaveCalls += 1;
    };
    const editor = createPlateEditor();
    plugin.handlers?.onKeyDown?.(
      editor,
      plugin
    )({ code: 'Not Enter' } as KeyboardEvent);
    expect(onLeaveCalls).toBe(0);
  });

  it('calls on leave callback and stops event propagation if Enter is pressed', () => {
    let onLeaveCalls = 0;
    onLeave = () => {
      onLeaveCalls += 1;
    };
    let stopPropagationCalled = false;
    const stopPropagation = () => {
      stopPropagationCalled = true;
    };
    const editor = createPlateEditor();
    plugin.handlers?.onKeyDown?.(
      editor,
      plugin
    )({ code: 'Enter', stopPropagation } as KeyboardEvent);
    expect(onLeaveCalls).toBe(1);
    expect(stopPropagationCalled).toBe(true);
  });
});
