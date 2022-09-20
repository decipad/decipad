import { css } from '@emotion/react';
import { black, p14Medium, yellow500 } from '../../primitives';

const updatePromptStyles = css(p14Medium, {
  backgroundColor: yellow500.rgb,
  color: black.rgb,
});

interface UpdatePromptProps {
  onReload: () => void;
}

export const UpdatePrompt = ({ onReload }: UpdatePromptProps) => {
  return (
    <span css={updatePromptStyles}>
      There is a new version of Deci available.{' '}
      <a href="/" onClick={onReload}>
        Click here
      </a>{' '}
      to update.
    </span>
  );
};
