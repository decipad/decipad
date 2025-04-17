import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { identity } from '@decipad/utils';
import { useStableCallback } from '@decipad/react-utils';
import { ProxyFieldProps } from './types';
import { ifVaries } from '../proxy/utils';
import { Input } from 'libs/ui/src/ui/input';
import { Label } from 'libs/ui/src/ui/label';
import { Textarea } from 'libs/ui/src/ui/textarea';
import { cn } from 'libs/lib/utils';
/**
 * Certain element properties are slow to update, and may be normalized when
 * they finally do update. The simplest solution is to mimic the pattern used
 * by macOS Numbers' sidebar and only update the property when the text field
 * is blurred.
 *
 * When the text field is focused, the current value is copied into a buffer.
 * Editing the text field modifies this buffer without changing the actual
 * value. When the text field is blurred, the contents of the buffer are written to
 * the element property.
 *
 * For a period of up to 500ms after the text field is blurred, the text field
 * shows the value of the buffer instead of the actual value. This is to ensure
 * that the text field does not flicker between the new value and the old value
 * while the property is being updated. This grace period ends early if the
 * property value changes before 500ms have elapsed.
 */
export const useWriteOnBlur = <T,>(
  value: T,
  setValueProp: (value: T) => void
) => {
  const setValue = useStableCallback(setValueProp);

  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const [isInGracePeriod, setIsInGracePeriod] = useState(false);
  const gracePeriodTimeout = useRef<null | ReturnType<typeof setTimeout>>(null);

  const onFocus = useCallback(() => {
    setLocalValue(value);
    setIsFocused(true);
    clearTimeout(gracePeriodTimeout.current ?? undefined);
  }, [value]);

  const onSubmit = useCallback(() => {
    if (localValue !== value) {
      setValue(localValue);
    }
  }, [value, localValue, setValue]);

  const onBlur = useCallback(() => {
    onSubmit();
    setIsFocused(false);
    setIsInGracePeriod(true);

    gracePeriodTimeout.current = setTimeout(() => {
      setIsInGracePeriod(false);
    }, 500);
  }, [onSubmit]);

  // End grace period early if the value changes
  useLayoutEffect(() => {
    setIsInGracePeriod(false);
    clearTimeout(gracePeriodTimeout.current ?? undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return [
    isFocused || isInGracePeriod ? localValue : value,
    setLocalValue,
    { onFocus, onBlur, onSubmit },
  ] as const;
};

export interface ProxyStringFieldProps extends ProxyFieldProps<string> {
  horizontal?: boolean;
  textarea?: boolean;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  normalizeValue?: (value: string) => string;
}

export const ProxyStringField = ({
  editor,
  horizontal = false,
  textarea = false,
  label,
  property,
  placeholder,
  onChange,
  normalizeValue = identity,
  disabled,
}: ProxyStringFieldProps) => {
  const [value, setValue, { onFocus, onBlur, onSubmit }] = useWriteOnBlur(
    ifVaries(property, ''),
    (newValue) => onChange(editor, newValue)
  );

  return (
    <div
      className={cn(
        'w-full flex flex-col gap-1.5',
        horizontal && 'flex-row justify-between'
      )}
    >
      <Label htmlFor="proxy-string-field" className="text-sm font-medium">
        {label}
      </Label>
      <div>
        {textarea ? (
          <Textarea
            id="proxy-string-field"
            placeholder={property === 'varies' ? 'Multiple' : placeholder}
            value={value}
            onChange={(e) => setValue(normalizeValue(e.target.value))}
            onFocus={onFocus}
            onBlur={onBlur}
            disabled={disabled}
            className={cn(horizontal ? 'w-[140px]' : 'w-full')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSubmit();
              }
            }}
          />
        ) : (
          <Input
            id="proxy-string-field"
            type="text"
            placeholder={property === 'varies' ? 'Multiple' : placeholder}
            value={value}
            onChange={(e) => setValue(normalizeValue(e.target.value))}
            onFocus={onFocus}
            onBlur={onBlur}
            disabled={disabled}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSubmit();
              }
            }}
            className={cn(horizontal ? 'w-[140px]' : 'w-full')}
          />
        )}
      </div>
    </div>
  );
};
