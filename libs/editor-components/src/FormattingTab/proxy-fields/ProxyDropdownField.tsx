import { ProxyFieldProps } from './types';
import { ReactNode } from 'react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from 'libs/ui/src/ui/select';
import { Label } from 'libs/ui/src/ui/label';
import { ifVaries } from '../proxy/utils';

export const ProxyDropdownField = <T extends string>({
  editor,
  label,
  property,
  onChange,
  options,
  labelForValue = (value) => value,
  iconForValue = () => null,
}: ProxyFieldProps<T> & {
  options: T[];
  labelForValue?: (value: T) => string;
  iconForValue?: (value: T) => ReactNode;
  variesIcon?: ReactNode;
  squareIcon?: boolean;
}) => {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="proxy-dropdown-field" className="text-sm font-medium">
        {label}
      </Label>
      <Select
        value={ifVaries(property, 'Multiple')}
        onValueChange={(value) => {
          onChange(editor, value as T);
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem value={option}>
                <>
                  {iconForValue(option) && (
                    <div className="scale-160 px-2">{iconForValue(option)}</div>
                  )}
                  {labelForValue(option)}
                </>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};
