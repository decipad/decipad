import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { Button, VoidBlock } from '../../atoms';
import { LeftArrow, RightArrow } from '../../icons';
import { PositiveIntegerInput } from '../../molecules';

const paginationControlWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
  width: '50px',
  height: '20px',
});

const iconWrapperStyles = css({
  width: '16px',
  height: '16px',
});

interface PaginationControlProps {
  page: number;
  startAt: number;
  maxPages: number;
  onPageChange: (page: number) => void;
}
export const PaginationControl: FC<PaginationControlProps> = ({
  page,
  startAt,
  maxPages,
  onPageChange,
}) => {
  return (
    <div css={paginationControlWrapperStyles}>
      <VoidBlock>
        <Button
          disabled={page <= startAt}
          onClick={useCallback(
            () => onPageChange(page - 1),
            [onPageChange, page]
          )}
        >
          <span css={iconWrapperStyles}>
            <LeftArrow title={`Go to page ${page - 1}`} />
          </span>
        </Button>
      </VoidBlock>
      <PositiveIntegerInput
        value={page}
        onChange={onPageChange}
        min={startAt}
        max={maxPages}
      />
      <VoidBlock>
        <Button
          disabled={page >= maxPages}
          onClick={useCallback(
            () => onPageChange(page + 1),
            [onPageChange, page]
          )}
        >
          <span css={iconWrapperStyles}>
            <RightArrow />
          </span>
        </Button>
      </VoidBlock>
    </div>
  );
};
