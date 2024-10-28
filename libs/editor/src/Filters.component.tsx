import { useNotebookWithIdState } from '@decipad/notebook-state';
import { assert } from '@decipad/utils';
import { omit } from 'lodash';
import { css } from '@emotion/react';
import { cssVar } from '@decipad/ui';
import { Close } from 'libs/ui/src/icons';
import { useFilters } from '@decipad/editor-hooks';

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
  weight: 500,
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
});

export const Filters = () => {
  const controller = useNotebookWithIdState((s) => s.controller!);
  const filters = useFilters(controller);

  return (
    <div css={filtersContainer}>
      {filters?.map((filter) => {
        return (
          <div css={filterWrapper}>
            <span css={filterName}>{filter.filterName}</span>
            <span css={filterValue}>{filter.value}</span>
            <button
              css={filterDelete}
              onClick={() => {
                filter;
                const integrationEntry = controller.getEntryFromId(
                  filter.integrationId
                );
                assert(integrationEntry != null);
                const [block, path] = integrationEntry;

                controller.apply({
                  type: 'set_node',
                  path,
                  properties: omit(block, 'children'),
                  newProperties: {
                    ...omit(block, 'children'),
                    filters: filters.filter((_, index) => {
                      return !(index === filter.filterIndex);
                    }),
                  },
                });
              }}
            >
              <Close />
            </button>
          </div>
        );
      })}
    </div>
  );
};
