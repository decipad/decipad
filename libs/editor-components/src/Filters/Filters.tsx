import { BlockResult } from '@decipad/computer-interfaces';
import { useComputer } from '@decipad/editor-hooks';
import { MyEditor, MyValue } from '@decipad/editor-types';
import {
  Button,
  cssVar,
  DropdownField,
  InputField,
  MenuItem,
  p13Medium,
} from '@decipad/ui';
import {
  useEditorController,
  useNotebookState,
  useNotebookWithIdState,
} from '@decipad/notebook-state';
import { FiltersContext, Filter } from '@decipad/integration-filters';
import { useNotebookId } from '@decipad/react-contexts';
import { useEditorState } from '@udecode/plate-common';
import { useContext, useState } from 'react';
import { css } from '@emotion/react';

const emptyFilter: Filter = {
  filterName: '',
  column: '',
  value: '',
};

const titleStyles = css([
  p13Medium,
  {
    color: cssVar('textHeavy'),
    flexShrink: 0,
    paddingBottom: '15px',
  },
]);

const filtersContainer = css({
  display: 'flex',
  flexDirection: 'column',
  marginBottom: '20px',
  marginTop: '20px',
});

export const Filters = () => {
  const computer = useComputer();
  const notebookId = useNotebookId();
  const editorState = useEditorState();
  // TODO remove empty filter
  const [draftFilter, setDraftFilter] = useState<Filter | undefined>(
    emptyFilter
  );
  const { filters, setFilters } = useContext(FiltersContext);

  const controller = useNotebookWithIdState((s) => s.editor);

  const integrationNodes = (editorState.value as MyValue).filter((node) => {
    return node.type === 'integration-block';
  });

  const integrationResults = computer.results$.useWithSelector((results) => {
    const integrationResults: [string, BlockResult][] = [];
    Object.values(results.blockResults).forEach((block) => {
      const integrationNode = integrationNodes.find(
        ({ id }) => id === block.id
      );
      const integrationName = integrationNode?.children[0].text;
      // Could just check for integrationName, but for clarity...
      if (integrationNode && integrationName) {
        integrationResults.push([integrationName, block]);
      }
    });
    return integrationResults;
  });

  // TODO give filter a name
  return (
    <div css={filtersContainer}>
      <div css={titleStyles}>Filters</div>
      {draftFilter && (
        <>
          <div css={titleStyles}>Add Filter</div>

          {/* TODO add name text field */}
          <InputField
            required
            size="small"
            label="Filter Name"
            name="filter-name"
            placeholder="Name value"
            value={draftFilter.filterName}
            onChange={(text) =>
              setDraftFilter((draftFilter = emptyFilter) => {
                return {
                  ...draftFilter,
                  filterName: text,
                };
              })
            }
            testId="draft-filter-name"
          />
          {/* TODO: do something with this select */}
          <DropdownField
            label="Column"
            triggerText={draftFilter?.column || 'Select a column'}
          >
            {integrationResults.flatMap(([integrationName, result]) => {
              if (result.result?.type.kind !== 'table') {
                return [];
              }
              return result.result?.type?.columnNames.map((colName) => {
                const columnKey = `${integrationName}.${colName}`;
                return (
                  <MenuItem
                    key={columnKey}
                    onSelect={() =>
                      setDraftFilter((draftFilter = emptyFilter) => {
                        return {
                          ...draftFilter,
                          column: columnKey,
                        };
                      })
                    }
                    selected={draftFilter?.column === columnKey}
                  >
                    {columnKey}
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
              setDraftFilter((draftFilter = emptyFilter) => {
                return {
                  ...draftFilter,
                  value: text,
                };
              })
            }
            testId="draft-filter-value"
          />
          <Button
            type="primary"
            onClick={() => {
              setFilters((filters) => {
                return [...filters, draftFilter];
              });
              // controller?.insertFilter(draftFilter);
              setTimeout(() => {
                console.log(controller?.children);
              }, 500);
            }}
          >
            Add filter
          </Button>
        </>
      )}
    </div>
  );
};
