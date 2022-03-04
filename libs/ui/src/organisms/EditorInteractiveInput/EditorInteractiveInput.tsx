import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { grey700, p32Medium } from '../../primitives';
import { Interactive } from '../../molecules';
import { useSubmittableInput } from '../../utils/useSubmittableInput';

const numberInputStyles = css(p32Medium, {
  color: grey700.rgb,
  borderRadius: '8px',
  ':hover, :focus': {
    background: '#F3F6FA', // TODO update color
  },
  minWidth: 0,
  width: '288px',
  padding: '6px 8px',
});

type InputProps = Parameters<typeof useSubmittableInput>[0];

interface EditorInteractiveProps
  extends Omit<ComponentProps<typeof Interactive>, 'children'> {
  onChangeValue?: InputProps['onChange'];
  value?: InputProps['value'];
}

export const EditorInteractiveInput = ({
  name,
  onChangeName,
  onChangeValue = noop,
  readOnly = false,
  value = '',
}: EditorInteractiveProps): ReturnType<FC> => {
  const valueInputProps = useSubmittableInput({
    onChange: onChangeValue,
    value,
  });
  return (
    <Interactive name={name} onChangeName={onChangeName} readOnly={readOnly}>
      <input {...valueInputProps} css={numberInputStyles} placeholder="10" />
    </Interactive>
  );
};
