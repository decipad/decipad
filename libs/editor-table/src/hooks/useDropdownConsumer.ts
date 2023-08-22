import { Result, getExprRef, materializeResult } from '@decipad/computer';
import {
  ELEMENT_VARIABLE_DEF,
  CellValueType,
  useTEditorRef,
  VariableDropdownElement,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { useCallback, useMemo, useState } from 'react';
import { useResolved } from '@decipad/react-utils';
import { DropdownOption } from '../types';
import {
  ElementObserverCallback,
  useElementObserver,
} from '@decipad/editor-components';

interface UseDropDownConsumerProps {
  varName: string;
  cellType: CellValueType | undefined;
}

interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  dropdownOptions: DropdownOption[];
}

export const useDropdownConsumer = ({
  varName,
  cellType,
}: UseDropDownConsumerProps): UseDropDownConsumerResults => {
  const computer = useComputer();
  const editor = useTEditorRef();

  const [dropdownOptions, setDropdownOptions] = useState<Array<DropdownOption>>(
    []
  );

  const dropdownObserver = useCallback<
    ElementObserverCallback<typeof ELEMENT_VARIABLE_DEF>
  >(() => {
    if (cellType?.kind !== 'dropdown') return;

    const d = editor.children.find(
      (n): n is VariableDropdownElement =>
        n.type === ELEMENT_VARIABLE_DEF &&
        n.variant === 'dropdown' &&
        n.id === cellType.id
    );
    if (!d) return;

    setDropdownOptions(
      d.children[1].options.map((o) => ({ ...o, focused: false }))
    );
  }, [cellType, editor.children]);

  useElementObserver(
    dropdownObserver,
    editor,
    ELEMENT_VARIABLE_DEF,
    cellType?.kind === 'dropdown' ? cellType.id : undefined
  );

  const dropdownResult = computer.getVarResult$.use(varName)?.result;
  const materializedDropdownResult = useResolved(
    useMemo(
      () =>
        dropdownResult != null ? materializeResult(dropdownResult) : undefined,
      [dropdownResult]
    )
  );

  return {
    dropdownResult: materializedDropdownResult,
    dropdownOptions,
  };
};
