import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Button, Chip } from '../../atoms';
import { ButtonGroup } from '../../molecules/ButtonGroup/ButtonGroup';
import { red50, red700 } from '../../primitives';

const errorBlockBlock = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '10px 24px 12px 0px',
  gap: 8,
  borderRadius: 8,
  backgroundColor: red50.rgb,
});

const errorBlockWrapperStyles = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'column',
  gap: 12,
  padding: '4px 8px',
});

const errorBlockRowStyles = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'row',
  gap: 8,
});

export interface ErrorBlockProps {
  readonly children: ReactNode;
}

export const ErrorBlock: React.FC<ErrorBlockProps> = ({ children }) => {
  return (
    <div css={errorBlockBlock}>
      <div css={errorBlockWrapperStyles}>
        <div css={errorBlockRowStyles}>
          <span style={{ color: red700.rgb, fontSize: 16 }}>
            {'Sorry, something went wrong. The error reference is'}
          </span>
          <Chip text="Error var"></Chip>
        </div>
        <div css={errorBlockRowStyles}>
          <ButtonGroup>
            <Button type="text">Download notebook</Button>
            <Button type="primary">Get support</Button>
            {children}
          </ButtonGroup>
        </div>
      </div>
    </div>
  );
};
