import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { Refresh } from '../../icons';
import { grey100, grey200, p13Medium } from '../../primitives';
import { Interactive } from '../../molecules';
import { useSubmittableInput } from '../../utils/useSubmittableInput';

const numberInputStyles = css(p13Medium, {
  background: grey100.rgb,
  borderRadius: '8px',
  ':hover, :focus': {
    background: grey200.rgb,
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
  onActionClick,
  onChangeValue = noop,
  readOnly = false,
  value = '',
}: EditorInteractiveProps): ReturnType<FC> => {
  const valueInputProps = useSubmittableInput({
    onChange: onChangeValue,
    value,
  });
  return (
    <Interactive
      icon={<Refresh />}
      name={name}
      onActionClick={onActionClick}
      onChangeName={onChangeName}
      readOnly={readOnly}
    >
      <input
        {...valueInputProps}
        css={numberInputStyles}
        placeholder="10"
        readOnly={readOnly}
      />
    </Interactive>
  );
};
