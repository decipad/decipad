import { MenuItem, DropdownField } from '@decipad/ui';
import { ProxyFieldProps } from './types';
import { useMyEditorRef } from '@decipad/editor-types';
import { ReactNode } from 'react';

export const ProxyDropdownField = <T extends string>({
  label,
  property,
  onChange,
  options,
  labelForValue = (value) => value,
  iconForValue = () => null,
  variesIcon,
}: ProxyFieldProps<T> & {
  options: T[];
  labelForValue?: (value: T) => string;
  iconForValue?: (value: T) => ReactNode;
  variesIcon?: ReactNode;
}) => {
  const editor = useMyEditorRef();
  const varies = property === 'varies';

  const trigger = (
    <>
      {varies ? variesIcon : iconForValue(property.value)}
      {varies ? 'Multiple' : labelForValue(property.value)}
    </>
  );

  return (
    <DropdownField label={label} trigger={trigger}>
      {options.map((option) => (
        <MenuItem
          key={option}
          icon={iconForValue(option)}
          // Palette icons used by ProxyColorDropdownField are not square
          squareIcon={false}
          css={{ columnGap: '6px' }}
          onSelect={() => onChange(editor, option)}
          selected={varies ? false : option === property.value}
        >
          {labelForValue(option)}
        </MenuItem>
      ))}
    </DropdownField>
  );
};
