import { css } from '@emotion/react';
import { FC } from 'react';
import { CheckboxSelected, CheckboxUnselected } from '../../icons';
import { CodeResultProps } from '../../types';

const numberResultStyles = css({
  wordBreak: 'break-all',
  height: '100%',
  '> svg': {
    width: '16px',
    height: '16px',
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
  },
});

const numberResultStylesShell = css({
  height: '32px',
  width: '16px',
  position: 'relative',
});

export const BooleanResult = ({
  value,
}: CodeResultProps<'boolean'>): ReturnType<FC> => {
  return (
    <div css={numberResultStylesShell}>
      <span css={numberResultStyles} contentEditable={false}>
        {value ? <CheckboxSelected /> : <CheckboxUnselected />}
      </span>
    </div>
  );
};
