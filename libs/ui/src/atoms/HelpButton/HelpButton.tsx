import { css } from '@emotion/react';
import { MouseEventHandler } from 'react';
import { QuestionMark } from '../../icons';
import { cssVar, p13Medium } from '../../primitives';

const styles = css(p13Medium, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  boxShadow: `0px 2px 24px -4px rgba(36, 36, 41, 0.06)`,
  border: `1px solid ${cssVar('highlightColor')}`,
  borderRadius: '8px',
  height: '40px',
  width: '40px',

  fontWeight: 900,
});

interface HelpButtonProps {
  readonly onClick?: MouseEventHandler<HTMLButtonElement>;
}

export const HelpButton = ({
  onClick,
}: HelpButtonProps): ReturnType<React.FC> => {
  return (
    <button css={styles} onClick={onClick}>
      <QuestionMark />
    </button>
  );
};
