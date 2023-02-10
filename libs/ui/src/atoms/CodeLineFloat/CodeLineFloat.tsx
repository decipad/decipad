import { css } from '@emotion/react';
import { PropsWithChildren, useEffect, useState } from 'react';
import { cssVar, mediumShadow } from '../../primitives';

export const CodeLineFloat: React.FC<
  PropsWithChildren<{ offsetTop: number; offsetLeft?: number }>
> = ({ children, offsetTop, offsetLeft = 0 }) => {
  const [cssAnim, setCssAnim] = useState(appearStyle);

  useEffect(() => setCssAnim(css({})), []);

  return (
    <div
      css={[wrapperStyle(offsetTop, offsetLeft), cssAnim]}
      onClick={(ev) => {
        ev.stopPropagation();
      }}
    >
      <div data-testid="code-line-float" css={codeLineStyle}>
        {children}
      </div>
    </div>
  );
};

const wrapperStyle = (offsetTop: number, offsetLeft: number) =>
  css({
    position: 'absolute',
    left: offsetLeft,
    top: offsetTop,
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
