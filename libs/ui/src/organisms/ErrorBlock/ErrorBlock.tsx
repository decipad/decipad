import { css } from '@emotion/react';
import { Button, Chip } from '../../atoms';
import { p16Regular, red50, red700 } from '../../primitives';

const centeredFlex = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

const errorBlockBlock = css(centeredFlex, {
  padding: '10px 24px 12px 0px',
  gap: 8,
  borderRadius: 8,
  backgroundColor: red50.rgb,
  width: 716,
});

const errorBlockWrapperStyles = css(centeredFlex, {
  flexDirection: 'column',
  gap: 12,
  padding: '4px 8px',
});

const errorMessageStypes = css(p16Regular, {
  color: red700.rgb,
});

const errorBlockRowStyles = css(centeredFlex, {
  flexDirection: 'row',
  gap: 8,
});

const buttonRow = css(centeredFlex, {
  gap: 10,
});

export interface ErrorBlockProps {
  readonly errorRef: string;
}

export const ErrorBlock: React.FC<ErrorBlockProps> = ({ errorRef }) => {
  return (
    <div css={errorBlockBlock} contentEditable={false}>
      <div css={errorBlockWrapperStyles}>
        <div css={errorBlockRowStyles}>
          <span css={errorMessageStypes}>
            {'Sorry, something went wrong. The error reference is'}
          </span>
          <Chip text={errorRef}></Chip>
        </div>
        <div css={buttonRow}>
          <Button type="text">Download notebook</Button>
          <Button type="primary">Get support</Button>
        </div>
      </div>
    </div>
  );
};
