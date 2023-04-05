import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { Button, VoidBlock } from '../../atoms';
import { LeftArrow, RightArrow } from '../../icons';
import { PositiveIntegerInput } from '../../molecules';
import { cssVar } from '../../primitives';

const paginationControlWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
  // border: `1px solid ${cssVar('highlightColor')}`,
  border: `1px solid red`,
  borderRadius: '6px',
  overflow: 'hidden',
  height: '25px',
});

const iconWrapperStyles = css({
  width: '16px',
  height: '16px',
});

const inputWrapperStyles = css({
  border: '1px solid',
  borderColor: cssVar('highlightColor'),
});

const leftButtonWrapperStyles = css({
  border: '1px solid',
  borderColor: cssVar('highlightColor'),
  borderLeftRadius: '8px',
});

const rightButtonWrapperStyles = css({
  border: '1px solid',
  borderColor: cssVar('highlightColor'),
  borderRightRadius: '8px',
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
    <div>
      <div css={paginationControlWrapperStyles}>
        <VoidBlock>
          <div css={leftButtonWrapperStyles}>
            <Button
              type="minimal"
              size="extraExtraSlim"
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
          </div>
        </VoidBlock>
        <div css={inputWrapperStyles}>
          <PositiveIntegerInput
            value={page}
            onChange={onPageChange}
            min={startAt}
            max={maxPages}
          />
        </div>
        <VoidBlock>
          <div css={rightButtonWrapperStyles}>
            <Button
              type="minimal"
              size="extraExtraSlim"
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
          </div>
        </VoidBlock>
      </div>
    </div>
  );
};
