/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { ArrowDiagonalTopRight, CaretDown, CaretRight } from '../../../icons';
import { cssVar, p14Medium } from '../../../primitives';
import * as Styled from './styles';

interface NumberCatalogHeadingProps {
  blockId: string;
  name: string;
  isHeadingExpanded: boolean;
  setIsHeadingExpanded: () => void;
}

export const NumberCatalogHeading = ({
  blockId,
  name,
  isHeadingExpanded,
  setIsHeadingExpanded,
}: NumberCatalogHeadingProps) => {
  // #h{id} is because of css query selectors, dont remove the h
  const cssSelector = `#h${blockId}`;
  return (
    <span css={numberCatalogListStyles}>
      <div>
        <Styled.IconOuterWrapper onClick={setIsHeadingExpanded}>
          <Styled.IconWrapper>
            {isHeadingExpanded && <CaretDown />}
            {!isHeadingExpanded && <CaretRight />}
          </Styled.IconWrapper>
        </Styled.IconOuterWrapper>
      </div>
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
        <a
          href={cssSelector}
          onClick={(ev) => {
            ev.preventDefault();
            window.history.pushState(null, '', cssSelector);
            window.dispatchEvent(new Event('hashchange'));
          }}
          data-testid="number-catalog-link"
          css={showLinkArrowStyles}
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
        </a>
      </span>
      <span
        css={css({
          opacity: 0,
          padding: '5px 4px 3px',
          height: '20px',
          width: '20px',
          display: 'inline-flex',
          color: 'black',
          svg: {
            width: '12px',
            height: '12px',
          },
        })}
        className="arrow-icon"
      >
        <ArrowDiagonalTopRight />
      </span>
    </span>
  );
};

export const numberCatalogListStyles = css(p14Medium, {
  padding: '4px 0px 4px 0px',
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  cursor: 'grab',
  minWidth: 0,
  minHeight: 0,
  // '&:hover': {
  //   'span:last-child span:last-child': {
  //     opacity: 1,
  //     cursor: 'pointer',
  //   },
  // },
});

export const showLinkArrowStyles = css({
  '&:hover span.arrow-icon': {
    opacity: 1,
    cursor: 'pointer',
  },
});
