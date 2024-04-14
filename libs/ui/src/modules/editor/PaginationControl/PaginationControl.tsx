import { css } from '@emotion/react';
import { FC, PropsWithChildren, useCallback } from 'react';
import { Button, PositiveIntegerInput } from '../../../shared';
import { ArrowBack, ArrowRight } from '../../../icons';
import { cssVar } from '../../../primitives';
import { VoidBlock } from '../VoidBlock/VoidBlock';

const paginationControlOuterWrapperStyles = css({
  display: 'flex',
});

const paginationControlWrapperStyles = css({
  flexGrow: 0,
  display: 'flex',
  flexDirection: 'row',
  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: '6px',
  overflow: 'hidden',
  height: '25px',
  width: 'auto',
});

const iconWrapperStyles = css({
  width: '16px',
  height: '16px',
});

const inputWrapperStyles = css({
  flexGrow: 0,
  borderLeft: `1px solid ${cssVar('borderSubdued')}`,
  borderRight: `1px solid ${cssVar('borderSubdued')}`,
});

const leftButtonWrapperStyles = css({
  flexGrow: 0,
});

const rightButtonWrapperStyles = css({
  flexGrow: 0,
});

const childrenWrapperStyles = css({
  lineHeight: '25px',
  marginLeft: '8px',
});

interface PaginationControlProps {
  page: number;
  startAt: number;
  maxPages: number;
  onPageChange: (page: number) => void;
}

export const PaginationControl: FC<
  PropsWithChildren<PaginationControlProps>
> = ({ page, startAt, maxPages, onPageChange, children }) => {
  const targetPage = useCallback(
    (current: number, diff: number): number =>
      Math.floor(((current - startAt + maxPages + diff) % maxPages) + startAt),
    [maxPages, startAt]
  );
  return (
    <div css={paginationControlOuterWrapperStyles}>
      <div css={paginationControlWrapperStyles}>
        <div css={leftButtonWrapperStyles}>
          <VoidBlock>
            <Button
              type="minimal"
              size="extraExtraSlim"
              data-testid={`Go to page ${targetPage(page, -1)}`}
              onClick={useCallback(
                () => onPageChange(targetPage(page, -1)),
                [onPageChange, page, targetPage]
              )}
            >
              <span css={iconWrapperStyles}>
                <ArrowBack />
              </span>
            </Button>
          </VoidBlock>
        </div>
        <div css={inputWrapperStyles}>
          <PositiveIntegerInput
            value={page}
            onChange={onPageChange}
            min={startAt}
            max={maxPages}
          />
        </div>
        <div css={rightButtonWrapperStyles}>
          <VoidBlock>
            <Button
              type="minimal"
              size="extraExtraSlim"
              data-testid={`Go to page ${targetPage(page, 1)}`}
              onClick={useCallback(
                () => onPageChange(targetPage(page, 1)),
                [onPageChange, page, targetPage]
              )}
            >
              <span css={iconWrapperStyles}>
                <ArrowRight />
              </span>
            </Button>
          </VoidBlock>
        </div>
      </div>
      <div css={childrenWrapperStyles}>{children}</div>
    </div>
  );
};
