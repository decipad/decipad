import { useNotebookWithIdState } from '@decipad/notebook-state';
import { css } from '@emotion/react';
import { cssVar } from '@decipad/ui';
import { Close } from 'libs/ui/src/icons';
import { useFilters } from '@decipad/editor-hooks';
import { isFlagEnabled } from '@decipad/feature-flags';

const filtersContainer = css({
  maxWidth: '620px',
  margin: '0 auto',
  paddingTop: '26px',
  paddingBottom: '26px',
});

const filterWrapper = css({
  display: 'inline-flex',
  gap: '1px',
  marginRight: '10px',
  color: cssVar('textDefault'),
  fontWeight: 500,
  fontSize: '0.85rem',
});

const borderRadius = 5;

const filterChild = css({
  background: cssVar('backgroundDefault'),
  padding: '6px 8px',
});
const filterName = css(filterChild, {
  borderBottomLeftRadius: borderRadius,
  borderTopLeftRadius: borderRadius,
});
const filterValue = css(filterChild, {});

const filterDelete = css(filterChild, {
  borderTopRightRadius: borderRadius,
  borderBottomRightRadius: borderRadius,
  padding: '4px',
  width: '24px',
  cursor: 'pointer',
  '&:hover': {
    background: cssVar('backgroundHeavy'),
  },
  '&:focus': {
    outline: `2px solid ${cssVar('backgroundHeavy')}`,
    outlineOffset: '-2px',
  },
});

export const Filters = () => {
  const controller = useNotebookWithIdState((s) => s.controller!);
  const { filters, deleteFilter } = useFilters(controller);
  if (!isFlagEnabled('INTEGRATION_FILTERS')) return null;

  return (
    <div css={filtersContainer}>
      {filters?.map((filter) => {
        return (
          <div
            key={`${filter.filterName}-${filter.columnId}`}
            css={filterWrapper}
          >
            <span css={filterName}>{filter.filterName}</span>
            <span css={filterValue}>{filter.value}</span>
            <button css={filterDelete} onClick={() => deleteFilter(filter)}>
              <Close />
            </button>
          </div>
        );
      })}
    </div>
  );
};
