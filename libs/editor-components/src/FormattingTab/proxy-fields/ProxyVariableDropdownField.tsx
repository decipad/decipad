import { useCallback, useId, useMemo } from 'react';
import { ProxyFieldProps } from './types';
import { useResults } from '../../hooks';
import { SelectItems } from '@decipad/ui';
import { SerializedType } from '@decipad/language-interfaces';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from 'libs/ui/src/ui/select';
import { ifVaries } from '../proxy/utils';

export const ProxyVariableDropdownField = ({
  editor,
  property,
  onChange,
  placeholder,
  filterType,
}: ProxyFieldProps<string> & {
  placeholder: string;
  filterType: (serializedType: SerializedType) => boolean;
}) => {
  const id = `dropdown-${useId()}`;
  const allResults = useResults({ enabled: true });

  const filteredResults = useMemo(
    () =>
      allResults.filter(({ blockType }) => blockType && filterType(blockType)),
    [allResults, filterType]
  );

  const onExecute = useCallback(
    (item: SelectItems) => {
      onChange(editor, item.blockId ?? '', item.item);
    },
    [editor, onChange]
  );

  return (
    <>
      <div className="flex flex-col gap-1" data-testid={id}>
        <Select
          value={ifVaries(property, 'Multiple')}
          onValueChange={(value) => {
            const item = filteredResults.find((r) => {
              if (!r.blockId) return false;
              return r.blockId === value;
            });

            if (!item) return;
            onExecute(item);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {filteredResults.map((option) => {
                if (!option.blockId) return null;
                return (
                  <SelectItem value={option.blockId}>
                    <>
                      {option.icon}
                      {option.item}
                    </>
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </>
  );
};
