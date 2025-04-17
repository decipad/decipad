import { ifVaries } from '../proxy/utils';
import { ProxyFieldProps } from './types';
import { InputFieldDate } from '@decipad/ui';
import { Label } from 'libs/ui/src/ui/label';

export interface ProxyDateFieldProps extends ProxyFieldProps<string> {
  disabled?: boolean;
}

export const ProxyDateField = ({
  editor,
  label,
  property,
  onChange,
  disabled,
}: ProxyDateFieldProps) => {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <InputFieldDate
        value={property === 'varies' ? 'Multiple' : ifVaries(property, '')}
        onChange={(newDate) => onChange(editor, newDate)}
        disabled={disabled}
      />
    </div>
  );
};
