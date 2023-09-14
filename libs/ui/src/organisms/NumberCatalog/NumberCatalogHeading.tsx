/* eslint decipad/css-prop-named-variable: 0 */
import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { ArrowDiagonalTopRight } from '../../icons';
import {
  black,
  cssVar,
  p14Medium,
  transparency,
  white,
} from '../../primitives';

interface NumberCatalogHeadingProps {
  blockId: string;
  name: string;
}

export const NumberCatalogHeading = ({
  blockId,
  name,
}: NumberCatalogHeadingProps) => {
  const [darkTheme] = useThemeFromStore();
  // #h{id} is because of css query selectors, dont remove the h
  const cssSelector = `#h${blockId}`;
  return (
    <a
      href={cssSelector}
      onClick={(ev) => {
        ev.preventDefault();
        window.history.pushState(null, '', cssSelector);
        window.dispatchEvent(new Event('hashchange'));
      }}
    >
      <span css={numberCatalogListStyles(darkTheme)}>
        <span
          css={css({
            display: 'inline-flex',
            gap: '6px',
            alignItems: 'center',
            svg: {
              width: '16px',
              height: '16px',
            },
          })}
        >
          <span
            css={css({
              position: 'relative',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              color: cssVar('textSubdued'),
              minWidth: 0,
            })}
          >
            {name}
          </span>
        </span>
        <span>
          <span
            css={css({
              opacity: 0,
              padding: '3px',
              height: '20px',
              width: '20px',
              display: 'inline-flex',
              color: 'black',
              svg: {
                width: '14px',
                height: '14px',
              },
            })}
          >
            <ArrowDiagonalTopRight />
          </span>
        </span>
      </span>
    </a>
  );
};

export const numberCatalogListStyles = (darkTheme: boolean) =>
  css(p14Medium, {
    padding: '4px 0px 4px 8px',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 20px',
    alignItems: 'center',
    gap: '8px',
    cursor: 'grab',
    minWidth: 0,
    minHeight: 0,
    '*:hover > &': {
      backgroundColor: transparency(darkTheme ? black : white, 0.5).rgba,
      'span:last-child span:last-child': {
        opacity: 1,
        cursor: 'pointer',
      },
    },
  });
