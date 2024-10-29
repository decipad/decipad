import { BlockResult, IdentifiedResult } from '@decipad/computer-interfaces';
import { useComputer } from '@decipad/editor-hooks';
import { type Filter } from '@decipad/editor-types';
import {
  Button,
  cssVar,
  DropdownField,
  InputField,
  MenuItem,
} from '@decipad/ui';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useCallback, useState } from 'react';
import { Result } from '@decipad/language-interfaces';
import { assert } from '@decipad/utils';
import { omit } from 'lodash';
import { elementFilters } from '@decipad/editor-utils';
import { nanoid } from 'nanoid';
import { css } from '@emotion/react';
import { buttonContainerStyles } from './Filters';

type DraftFilter = Partial<
  Filter & {
    integrationId: string;
    integrationName: string;
    columnName: string;
  }
>;

type TableResult = {
  varName: string;
  id: string;
  result: Result.Result<'table'>;
};

export const newFilterSymbol = Symbol('newFilter');
export type NewFilterSymbol = typeof newFilterSymbol;

const newFilterStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  background: cssVar('backgroundDefault'),
  padding: '12px 8px',
  borderRadius: '8px',
});

export const DraftFilter = ({
  initialFilter,
  setEditingFilterId,
}: {
  initialFilter: DraftFilter;
  setEditingFilterId: (id?: string | NewFilterSymbol) => void;
}) => {
  const computer = useComputer();
  const controller = useNotebookWithIdState((s) => s.controller!);

  const tableResults: TableResult[] = computer.results$.useWithSelector(
    (results) => {
      const integrationResults: {
        varName: string;
        id: string;
        result: Result.Result<'table'>;
      }[] = [];
      Object.values(results.blockResults)
        .filter((block: BlockResult): block is IdentifiedResult => {
          return (
            block.type === 'computer-result' &&
            block.result.type.kind === 'table'
          );
        })
        .forEach((block) => {
          const resultKind = block.result.type.kind;
          const integrationName = computer.getSymbolDefinedInBlock(block.id);
          if (
            integrationName &&
            (resultKind === 'table' || resultKind === 'materialized-table')
          ) {
            // Could just check for integrationName, but for clarity...
            integrationResults.push({
              id: block.id,
              varName: integrationName,
              result: block.result as Result.Result<'table'>,
            });
          }
        });
      return integrationResults;
    }
  );
  const columnKeys = tableResults.flatMap(({ varName, result }) => {
    return result.type.columnNames.map((colName) => {
      return `${varName}.${colName}`;
    });
  });

  const selectedKey = columnKeys.find(
    (key) => computer.getVarBlockId(key) === initialFilter.columnId
  );
  const [integrationName, columnName] = selectedKey?.split('.') ?? [];

  const [draftFilter, setDraftFilter] = useState<DraftFilter>({
    ...initialFilter,
    columnName,
    integrationName,
  });

  const handleSave = useCallback(() => {
    const { filterName, columnId, integrationId, value } = draftFilter;
    assert(
      columnId != null &&
        integrationId != null &&
        value != null &&
        filterName != null
    );
    const integrationEntry = controller.getEntryFromId(integrationId);

    assert(integrationEntry != null);
    const [block, path] = integrationEntry;

    const newFilter = {
      id: draftFilter.id ?? nanoid(),
      columnId,
      filterName,
      value,
    };

    const filters: Filter[] = draftFilter.id
      ? elementFilters(block).map((filter) => {
          return filter.id === draftFilter.id
            ? {
                ...filter,
                value,
              }
            : filter;
        })
      : [...elementFilters(block), newFilter];

    controller.apply({
      type: 'set_node',
      path,
      properties: omit(block, 'children'),
      // Warning: here be yolo types
      newProperties: {
        ...omit(block, 'children'),
        filters,
      },
    });

    setEditingFilterId(undefined);
  }, [draftFilter, setEditingFilterId]);

  return (
    <div css={newFilterStyles}>
      <InputField
        autoFocus
        required
        size="small"
        label="Filter Name"
        name="filter-name"
        placeholder="Name value"
        value={draftFilter.filterName}
        onChange={(text) =>
          setDraftFilter((dFilter = {}) => {
            return {
              ...dFilter,
              filterName: text,
            };
          })
        }
        testId="draft-filter-name"
      />
      <DropdownField
        label="Column"
        triggerText={
          draftFilter.integrationName && draftFilter.columnName
            ? `${draftFilter.integrationName}.${draftFilter.columnName}`
            : 'Select a column'
        }
      >
        {tableResults.flatMap(({ varName, id, result }) => {
          return result.type.columnNames.map((colName) => {
            const key = `${varName}.${colName}`;
            const columnId = computer.getVarBlockId(key);
            assert(columnId != null);
            return (
              <MenuItem
                key={key}
                onSelect={() =>
                  setDraftFilter((dFilter): DraftFilter => {
                    return {
                      ...dFilter,
                      columnId,
                      columnName: colName,
                      integrationName: varName,
                      integrationId: id,
                    };
                  })
                }
                selected={draftFilter?.columnId === key}
              >
                {varName}.{colName}
              </MenuItem>
            );
          });
        })}
      </DropdownField>
      <InputField
        required
        size="small"
        label="Value"
        name="filter-value"
        placeholder="Filter value"
        value={draftFilter.value}
        onChange={(text) =>
          setDraftFilter((dFilter) => {
            return {
              ...dFilter,
              value: text,
            };
          })
        }
        testId="draft-filter-value"
      />
      <div css={buttonContainerStyles}>
        <Button type="text" onClick={handleSave}>
          Save filter
        </Button>
        <Button type="text" onClick={() => setEditingFilterId(undefined)}>
          Cancel
        </Button>
      </div>
    </div>
  );
};
