import {
  BlockResult,
  Computer,
  IdentifiedResult,
} from '@decipad/computer-interfaces';
import {
  useComputer,
  useFilteredTabs,
  useFilters,
} from '@decipad/editor-hooks';
import { type Filter } from '@decipad/editor-types';
import {
  Button,
  cssVar,
  DropdownField,
  InputField,
  MenuItem,
  MenuList,
  p13Medium,
  Tooltip,
} from '@decipad/ui';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { Dispatch, SetStateAction, useState } from 'react';
import { css } from '@emotion/react';
import { Result } from '@decipad/language-interfaces';
import { assert } from '@decipad/utils';
import { noop, omit } from 'lodash';
import { elementFilters } from '@decipad/editor-utils';
import { EditorController } from '@decipad/notebook-tabs';
import { Add, Duplicate, Edit, Ellipsis, Trash } from 'libs/ui/src/icons';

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

const titleStyles = css([
  p13Medium,
  {
    color: cssVar('textHeavy'),
  },
]);

const newFilterStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  background: cssVar('backgroundDefault'),
  padding: '12px 8px',
  borderRadius: '8px',
});

const buttonContainerStyles = css({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: '8px',
  '> button': {
    flex: '0 0 auto',
  },
});

const DraftFilter = ({
  draftFilter,
  setDraftFilter,
  tableResults,
  computer,
  controller,
}: {
  draftFilter: DraftFilter;
  setDraftFilter: Dispatch<SetStateAction<DraftFilter | undefined>>;
  tableResults: TableResult[];
  computer: Computer;
  controller: EditorController;
}) => {
  return (
    <div css={newFilterStyles}>
      <InputField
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
        <Button
          type="text"
          onClick={() => {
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

            const filters: Filter[] = [
              ...elementFilters(block),
              { columnId, filterName, value },
            ];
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

            setDraftFilter(undefined);
          }}
        >
          Save filter
        </Button>
        <Button type="text" onClick={() => setDraftFilter(undefined)}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

const filterListStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
});

const filterListItemStyles = css({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  ':first-child': {
    flex: '1',
  },
});

const filterMenuHandleStyles = css({
  width: 32,
  height: 32,
  padding: 8,
});

const filterNameStyles = css({
  flex: '1',
});
const FilterListItem = ({ filter }: { filter: Filter }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = (
    <div css={filterMenuHandleStyles} onClick={() => setMenuOpen((x) => !x)}>
      <Ellipsis />
    </div>
  );

  return (
    <div css={filterListItemStyles}>
      <div css={filterNameStyles}>
        <InputField
          type="text"
          size="small"
          value={filter.filterName}
          onChange={noop}
          // onFocus={onFocus}
          // onBlur={onBlur}
          // onEnter={onSubmit}
        />
      </div>
      {
        <MenuList
          root
          open={menuOpen}
          onChangeOpen={setMenuOpen}
          trigger={menuButton}
          dropdown
          side="right"
        >
          <MenuItem icon={<Edit />}>Edit</MenuItem>
          <MenuItem icon={<Duplicate />}>Duplicate</MenuItem>
          <MenuItem icon={<Trash />}>Delete</MenuItem>
        </MenuList>
      }
    </div>
  );
};

const FilterList = ({
  filters,
  addFilter,
}: {
  filters: Filter[];
  addFilter: () => void;
}) => {
  return (
    <div css={filterListStyles}>
      {filters.map((filter, i) => {
        return <FilterListItem key={i} filter={filter} />;
      })}
      <Button onClick={addFilter}>Add Fiter +</Button>
    </div>
  );
};

export const Filters = () => {
  const computer = useComputer();
  // TODO remove empty filter
  const [draftFilter, setDraftFilter] = useState<DraftFilter>();
  const controller = useNotebookWithIdState((s) => s.controller!);
  const filters = useFilters(controller);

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

  // TODO give filter a name
  return (
    <>
      <div css={titleStyles}>Filters</div>
      {draftFilter ? (
        <DraftFilter
          draftFilter={draftFilter}
          setDraftFilter={setDraftFilter}
          tableResults={tableResults}
          computer={computer}
          controller={controller}
        />
      ) : (
        <FilterList filters={filters} addFilter={() => setDraftFilter({})} />
      )}
    </>
  );
};
