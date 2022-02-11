import { noop } from '@decipad/utils';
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

interface EditorInputSliderProps {
  name: string;
  max: string;
  min: string;
  onChangeName: ComponentProps<typeof CellInput>['onChange'];
  onChangeValue?: (newValue: string) => void;
  readOnly?: boolean;
  value: string;
}

export const EditorInputSlider = ({
  name,
  max,
  min,
  onChangeName,
  onChangeValue = noop,
  readOnly,
  value,
}: EditorInputSliderProps): ReturnType<FC> => {
  return (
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
        <input
          type="range"
          max={max}
          min={min}
          onChange={(e) => onChangeValue(e.target.value)}
          value={value}
        />
      </span>
    </div>
  );
};
