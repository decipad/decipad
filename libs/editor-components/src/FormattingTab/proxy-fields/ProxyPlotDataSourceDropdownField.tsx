import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { ProxyFieldProps } from './types';
import { useResults } from '../../hooks';
import {
  DropdownMenu,
  SelectItems,
  DropdownFieldLabel,
  DropdownFieldTrigger,
} from '@decipad/ui';
import { SerializedType, Table } from '@decipad/language-interfaces';
import { getInitialAxes } from 'libs/ui/src/modules/editor/PlotParams/helpers';
import { AcceptableChartShapesForCombo, MyEditor } from '@decipad/editor-types';
import { getExprRef } from '@decipad/computer';

export const ProxyPlotDataSourceDropdownField = ({
  editor,
  label,
  property,
  onChange,
  placeholder,
  filterType,
  onXColumnNameChange,
  onYColumnNamesChange,
  onYColumnChartTypesChange,
}: ProxyFieldProps<string> & {
  placeholder: string;
  filterType: (serializedType: SerializedType) => boolean;
  onXColumnNameChange: (editor: MyEditor, columnName: string) => void;
  onYColumnNamesChange: (editor: MyEditor, columnNames: string[]) => void;
  onYColumnChartTypesChange: (
    editor: MyEditor,
    columnChartTypes: AcceptableChartShapesForCombo[]
  ) => void;
}) => {
  const id = `dropdown-${useId()}`;
  const [open, setOpen] = useState(false);
  const allResults = useResults({ enabled: true });

  const hasBlockId = property !== 'varies' && property.value !== '';

  const filteredResults = useMemo(
    () =>
      allResults.filter(({ blockType }) => blockType && filterType(blockType)),
    [allResults, filterType]
  );

  const result = useMemo(() => {
    if (property === 'varies') return null;
    return (
      allResults.find((r) => getExprRef(r.blockId ?? '') === property.value) ??
      null
    );
  }, [allResults, property]);

  const triggerText = useMemo(() => {
    if (property === 'varies') return 'Multiple';
    if (!hasBlockId) return placeholder;
    if (!result) return 'No data sources';
    return result.item;
  }, [property, result, hasBlockId, placeholder]);

  const onExecute = useCallback(
    (item: SelectItems) => {
      if (!item.blockId) return;
      onChange(editor, getExprRef(item.blockId));

      const { initialX, initialY } = getInitialAxes(
        (item.blockType as Table).columnNames,
        (item.blockType as Table).columnTypes,
        false
      );

      onXColumnNameChange(editor, initialX);
      onYColumnNamesChange(editor, [initialY]);
      onYColumnChartTypesChange(editor, ['bar']);
      setOpen(false);
    },
    [
      editor,
      onChange,
      onXColumnNameChange,
      onYColumnNamesChange,
      onYColumnChartTypesChange,
    ]
  );

  return (
    <div>
      <DropdownFieldLabel id={id}>{label}</DropdownFieldLabel>
      <DropdownMenu
        open={open}
        setOpen={setOpen}
        onExecute={onExecute}
        items={filteredResults}
        selectedId={result?.id}
        renderEmpty="No data sources"
        isCombobox
      >
        <DropdownFieldTrigger id={id} icon={result?.icon}>
          {triggerText}
        </DropdownFieldTrigger>
      </DropdownMenu>
    </div>
  );
};
