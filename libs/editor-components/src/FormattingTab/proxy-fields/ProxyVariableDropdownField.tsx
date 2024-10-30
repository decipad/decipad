import { useCallback, useId, useMemo, useState } from 'react';
import { ProxyFieldProps } from './types';
import { UseResultsOptions, useResults } from '../../hooks';
import {
  DropdownMenu,
  SelectItems,
  DropdownFieldLabel,
  DropdownFieldTrigger,
} from '@decipad/ui';
import { Trash } from 'libs/ui/src/icons';

export const ProxyVariableDropdownField = ({
  editor,
  label,
  showNoneOption = false,
  property,
  onChange,
  placeholder,
  filterType,
}: ProxyFieldProps<string> & {
  showNoneOption?: boolean;
  placeholder: string;
  filterType: UseResultsOptions['filterType'];
}) => {
  const id = `dropdown-${useId()}`;
  const [open, setOpen] = useState(false);
  const allResults = useResults({ enabled: true, filterType });

  /**
   * FIXME before merge: If the type of the selected variable changes and fails
   * filterType, UI will incorrectly report that no variable is selected.
   */
  const result = useMemo(() => {
    if (property === 'varies') return null;
    return allResults.find((r) => r.blockId === property.value) ?? null;
  }, [allResults, property]);

  const onExecute = useCallback(
    (item: SelectItems) => {
      onChange(editor, item.blockId ?? '');
      setOpen(false);
    },
    [editor, onChange]
  );

  const groups = useMemo((): SelectItems[] => {
    if (!showNoneOption || !result) return allResults;
    return [
      {
        item: 'Remove value',
        icon: <Trash />,
      },
      ...allResults,
    ];
  }, [allResults, showNoneOption, result]);

  return (
    <div>
      <DropdownFieldLabel id={id}>{label}</DropdownFieldLabel>
      <DropdownMenu
        open={open}
        setOpen={setOpen}
        onExecute={onExecute}
        groups={groups}
        selectedIndex={result?.index}
        renderEmpty="No variables"
      >
        <DropdownFieldTrigger id={id} icon={result?.icon}>
          {property === 'varies' ? 'Multiple' : result?.item ?? placeholder}
        </DropdownFieldTrigger>
      </DropdownMenu>
    </div>
  );
};
