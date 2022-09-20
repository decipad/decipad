import { css } from '@emotion/react';
import { black, p18Regular, yellow500 } from '../../primitives';

const updatePromptStyles = css(p18Regular, {
  backgroundColor: yellow500.rgb,
  color: black.rgb,
});

const updatePromptLinkStyles = css(p18Regular, {
  textDecoration: 'underline',
});

interface UpdatePromptProps {
  onReload: () => void;
}

export const UpdatePrompt = ({ onReload }: UpdatePromptProps) => {
  return (
    <div css={updatePromptStyles}>
      There is a new version of Deci available.
      <a css={updatePromptLinkStyles} href="/" onClick={onReload}>
        Click here to update
      </a>
    </div>
  );
};
