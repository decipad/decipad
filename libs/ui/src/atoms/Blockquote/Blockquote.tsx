import { useIsBlockActive } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Warning } from '../../icons';
import { cssVar, grey100, grey500, grey600, setCssVar } from '../../primitives';
import { blockAlignment } from '../../styles';

const verticalPadding = '12px';
const verticalMargin = `${blockAlignment.blockquote.paddingTop}`;

const styles = css(
  blockAlignment.blockquote.typography,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
    backgroundColor: `${grey100.rgb}`,
    color: `${grey500.rgb}`,
    lineHeight: '21px',
    margin: `${verticalMargin} auto 0 auto`,
    padding: `${verticalPadding} 16px`,
    borderRadius: '8px',
    width: 'min(100%, 580px)',
  }
);

const inlineStyles = css({
  gridArea: 'inline-res',
  display: 'flex',
  gap: '16px',
  height: 'fit-content',
  maxWidth: '100%',
  userSelect: 'none',
});

const activeStyles = css({
  backgroundColor: cssVar('highlightColor'),
  boxShadow: `0px 0px 0px 100vmin ${cssVar('highlightColor')}`,
  clipPath: `inset(0 -8px 0 -8px round 8px)`,
});

interface BlockquoteProps {
  readonly children: ReactNode;
}

const iconWrapperStyles = css({
  cursor: 'pointer',
  alignSelf: 'center',
  color: `${grey600.rgb}`,
  '> svg': {
    height: '16px',
    width: '16px',
  },
});

export const Blockquote = ({
  children,
}: BlockquoteProps): ReturnType<React.FC> => {
  const isBlockActive = useIsBlockActive();
  return (
    <blockquote css={[styles, inlineStyles, isBlockActive && activeStyles]}>
      <span css={iconWrapperStyles}>
        <Warning />
      </span>
      <div>{children}</div>
    </blockquote>
  );
};
