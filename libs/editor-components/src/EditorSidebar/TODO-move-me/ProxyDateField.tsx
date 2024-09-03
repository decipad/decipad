import { useMyEditorRef } from '@decipad/editor-types';
import { ProxyStringField, ProxyStringFieldProps } from './ProxyStringField';
import { DatePickerWrapper } from '@decipad/ui';

export const ProxyDateField = ({
  property,
  onChange,
  ...props
}: ProxyStringFieldProps) => {
  const editor = useMyEditorRef();

  return (
    <DatePickerWrapper
      open={null}
      granularity="day"
      value={property === 'varies' ? '' : property.value}
      onChange={(value) => onChange(editor, value)}
      customInput={
        <div>
          <ProxyStringField
            property={property}
            onChange={onChange}
            {...props}
          />
        </div>
      }
    />
  );
};
