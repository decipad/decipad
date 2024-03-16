import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import { css } from '@emotion/react';
import { DataViewRow, PaginationControl, p13Medium } from '@decipad/ui';
import { DataViewElement } from '@decipad/editor-types';
import { AggregationKind, Column } from '../../types';
import { treeToTable } from '../../utils/treeToTable';
import { useDataViewLayoutData } from '../../hooks';
import { DataViewDataGroupElement } from '../DataViewDataGroup';
import { DataViewTableHeader } from '..';
import { SmartCell } from '../SmartCell';
<<<<<<< HEAD
=======
import { usePushDataViewToComputer } from '../../hooks/usePushDataViewToComputer';
import { DataViewElement, DataViewFilter } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
>>>>>>> main

export interface DataViewLayoutProps {
  element: DataViewElement;
  tableName: string;
  columns: Column[];
  aggregationTypes: Array<AggregationKind | undefined>;
  expandedGroups: string[] | undefined;
  onChangeExpandedGroups: (expandedGroups: string[]) => void;
  rotate: boolean;
  headers: ReactNode[];
  filters: Array<DataViewFilter | undefined>;
}

const MAX_PAGE_SIZE = 60;
const paginationExplanationStyles = css(p13Medium, {
  lineHeight: '24px',
});
const paginationWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
});

export const DataViewDataLayout: FC<DataViewLayoutProps> = ({
  element,
  tableName,
  columns,
  aggregationTypes,
  expandedGroups = [],
  onChangeExpandedGroups,
  rotate,
  headers,
  filters,
}: DataViewLayoutProps) => {
  const groups = useDataViewLayoutData({
    tableName,
    blockId: element.id,
    columns,
    aggregationTypes,
    expandedGroups,
    includeTotal: true,
    preventExpansion: rotate,
    rotate,
    filters,
  });

  const [page, setPage] = useState(1);
  const pageGroups = useMemo(() => {
    if (!groups) {
      return [];
    }
    const offset = (page - 1) * MAX_PAGE_SIZE;
    return groups.slice(offset, offset + MAX_PAGE_SIZE);
  }, [groups, page]);

  useEffect(() => {
    if (pageGroups.length === 0 && page > 1) {
      setPage(1);
    }
  }, [page, pageGroups.length]);

  const table = useMemo(
    () =>
      treeToTable(
        {
          elementType: 'group',
          children: pageGroups,
          replicaCount: 1,
          aggregationResult: undefined,
          aggregationExpression: undefined,
        },
        {
          rotate,
        }
      ),
    [pageGroups, rotate]
  );

  const cols = useMemo(
    () =>
      table.map((row) => {
        return row.reduce((previous, current) => {
          const colspan = current && current.colspan ? current.colspan : 0;
          return previous + colspan;
        }, 0);
      }),
    [table]
  );

  const maxCols = Math.max(...cols);

  const maxPages = useMemo(
    () => (groups ? Math.ceil(groups.length / MAX_PAGE_SIZE) : 0),
    [groups]
  );

  return (
    <>
      {table.map((row, index) => {
        return (
          <DataViewRow
            key={`${table.indexOf(row)}-${index}}`}
            isFullWidth={row.length === maxCols}
            isBeforeFullWidthRow={
              table[index + 1] && table[index + 1].length === maxCols
            }
            global={row.some((r) => r.global)}
            rotate={rotate}
          >
            {rotate && headers[index]}
            {row.map((cell, cellIndex) => (
              <DataViewDataGroupElement
                key={`${table.indexOf(row)}-${index}-${cellIndex}}`}
                index={index}
                element={cell}
                aggregationType={aggregationTypes[cellIndex]}
                Header={DataViewTableHeader}
                SmartCell={SmartCell}
                isFullWidthRow={row.length === maxCols}
                expandedGroups={expandedGroups}
                onChangeExpandedGroups={onChangeExpandedGroups}
                groupLength={row.length}
                rotate={rotate}
                isFirstLevel={index === 0}
              />
            ))}
          </DataViewRow>
        );
      })}
      {groups && groups.length > MAX_PAGE_SIZE && (
        <tr>
          <td colSpan={maxCols}>
            <div css={paginationWrapperStyles}>
              <PaginationControl
                page={page}
                startAt={1}
                maxPages={maxPages}
                onPageChange={setPage}
              />
              <span css={paginationExplanationStyles}>
                Page {page} of {maxPages}
              </span>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};
