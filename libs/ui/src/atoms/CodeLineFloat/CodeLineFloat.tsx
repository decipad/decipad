import { css } from '@emotion/react';
import { PropsWithChildren, useEffect, useState } from 'react';
import { cssVar, mediumShadow } from '../../primitives';
import { KeyboardKey } from '../KeyboardKey/KeyboardKey';

export const CodeLineFloat: React.FC<
  PropsWithChildren<{ offsetTop: number }>
> = ({ children, offsetTop }) => {
  const [cssAnim, setCssAnim] = useState(appearStyle);

  useEffect(() => setCssAnim(css({})), []);

  return (
    <div
      css={[wrapperStyle(offsetTop), cssAnim]}
      onClick={(ev) => {
        ev.stopPropagation();
      }}
    >
      <div data-testid="code-line-float" css={codeLineStyle}>
        {children}
      </div>

      <div css={instructionsStyle}>
        <div css={{ width: '1.5rem' }}></div>
        <div>
          <KeyboardKey>ESC</KeyboardKey> or <KeyboardKey>ENTER</KeyboardKey> to
          dismiss
        </div>
      </div>
    </div>
  );
};

const wrapperStyle = (offsetTop: number) =>
  css({
    position: 'absolute',
    left: 0,
    top: `${offsetTop}px`,
    width: '375px',
    zIndex: 10,
    marginTop: '2px',
    padding: '8px 8px 0px 8px',

    cursor: 'initial',

    transition: 'opacity 60ms ease-in, transform 60ms ease-in',

    borderRadius: '12px',
    border: `1px solid ${cssVar('borderHighlightColor')}`,
    backgroundColor: cssVar('highlightColor'),

    boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
  });

const appearStyle = css({
  opacity: 0,
  transform: 'translateY(32px)',
});

const codeLineStyle = css({
  pointerEvents: 'all',
});

const instructionsStyle = css({
  height: '36px',
  fontSize: '12px',
  fontWeight: 500,

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',

  padding: 0,
});
