import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { CellInput } from '../../atoms/CellInput/CellInput';
import { grey200 } from '../../primitives';
import { identifierNamePattern } from '../../utils/language';

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  padding: '12px 0',
});

const nameWrapperStyles = css({
  flexShrink: 1,
});

const valueWrapperStyles = css({
  border: `1px solid ${grey200.rgb}`,
  borderRadius: '6px',
  padding: '0 2px',
});

const buttonStyles = css({
  background: '#eee',
  border: '1px solid #ccc',
});

interface EditorInputProps {
  name: string;
  onChangeName: ComponentProps<typeof CellInput>['onChange'];
  onChangeValue: ComponentProps<typeof CellInput>['onChange'];
  readOnly: boolean;
  value: string;
}

export const EditorInput = ({
  name,
  onChangeName,
  onChangeValue,
  onConvert,
  readOnly,
  value,
}: EditorInputProps): ReturnType<FC> => {
  return (
    <div>
      <div css={tableTitleWrapper}>
        <span css={nameWrapperStyles}>
          <CellInput
            onChange={onChangeName}
            placeholder="VariableName"
            readOnly={readOnly}
            transform={(newValue) =>
              newValue.match(identifierNamePattern)?.join('') ?? ''
            }
            value={name}
            variant="heading"
          />
        </span>
        <span css={valueWrapperStyles}>
          <CellInput onChange={onChangeValue} placeholder="10" value={value} />
        </span>
      </div>
      <div>
        You can convert this element to code{' '}
        <button css={buttonStyles} onClick={onConvert}>
          Convert
        </button>
      </div>
    </div>
  );
};
