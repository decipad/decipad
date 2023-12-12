import isHotkey from 'is-hotkey';
import { useCallback, useEffect } from 'react';
import { Toggle } from '../../atoms';
import type { CellProps } from './types';
import { useIsCellEditable } from './useIsCellEditable';

export const CellEditorBoolean = (cellProps: CellProps) => {
  const { value, onChange, eventTarget } = cellProps;

  const editable = useIsCellEditable(cellProps);

  const toggleValue = useCallback(() => {
    onChange?.(value === 'true' ? 'false' : 'true');
  }, [onChange, value]);

  useEffect(() => {
    if (!eventTarget) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (isHotkey(['space', 'enter'], event)) {
        toggleValue();
      }
    };

    eventTarget.addEventListener(
      'keydown',
      onKeyDown as unknown as EventListener
    );

    return () => {
      eventTarget.removeEventListener(
        'keydown',
        onKeyDown as unknown as EventListener
      );
    };
  }, [eventTarget, toggleValue]);

  return (
    <Toggle
      active={value === 'true'}
      onChange={(newValue) => onChange?.(newValue ? 'true' : 'false')}
      parentType="table"
      disabled={!editable}
    />
  );
};
