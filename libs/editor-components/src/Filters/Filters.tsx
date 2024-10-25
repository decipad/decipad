import { BlockResult, IdentifiedResult } from '@decipad/computer-interfaces';
import { useComputer } from '@decipad/editor-hooks';
import { ELEMENT_INTEGRATION, MyEditor, MyValue } from '@decipad/editor-types';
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
import { IntegrationTypes } from '@decipad/editor-types';
import { useNotebookId } from '@decipad/react-contexts';
import { useEditorState } from '@udecode/plate-common';
import { useContext, useState } from 'react';
import { css } from '@emotion/react';
import { Result, SerializedTypeKind } from '@decipad/language-interfaces';
import { assert } from '@decipad/utils';
import { omit } from 'lodash';

type DraftFilter = Partial<
  IntegrationTypes.Filter & {
    integrationId: string;
    integrationName: string;
    columnName: string;
  }
>;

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
  const [draftFilter, setDraftFilter] = useState<DraftFilter>({});
  const controller = useNotebookWithIdState((s) => s.controller!);

  const integrationResults = computer.results$.useWithSelector((results) => {
    const integrationResults: {
      varName: string;
      id: string;
      result: Result.Result<'table'>;
    }[] = [];
    Object.values(results.blockResults)
      .filter((block: BlockResult): block is IdentifiedResult => {
        return (
          block.type === 'computer-result' && block.result.type.kind === 'table'
        );
      })
      .forEach((block) => {
        const integrationName = computer.getSymbolDefinedInBlock(block.id);
        assert(integrationName != null);

        // Could just check for integrationName, but for clarity...
        integrationResults.push({
          id: block.id,
          varName: integrationName,
          result: block.result as Result.Result<'table'>,
        });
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
              setDraftFilter((draftFilter = {}) => {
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
            triggerText={
              draftFilter.integrationName && draftFilter.columnName
                ? `${draftFilter.integrationName}.${draftFilter.columnName}`
                : 'Select a column'
            }
          >
            {integrationResults.flatMap(({ varName, id, result }) => {
              return result.type.columnNames.map((colName) => {
                const key = `${varName}.${colName}`;
                const columnId = computer.getVarBlockId(key);
                assert(columnId != null);
                return (
                  <MenuItem
                    key={key}
                    onSelect={() =>
                      setDraftFilter((draftFilter): DraftFilter => {
                        return {
                          ...draftFilter,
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
              setDraftFilter((draftFilter) => {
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
              // TODO add filter to integration
              const { filterName, columnId, integrationId, value } =
                draftFilter;
              // TODO fix this
              assert(
                columnId != null &&
                  integrationId != null &&
                  value != null &&
                  filterName != null
              );
              const integrationEntry = controller.getEntryFromId(integrationId);

              assert(integrationEntry != null);
              const [integrationBlock, path] = integrationEntry;
              assert(integrationBlock.type === ELEMENT_INTEGRATION);
              const filters: IntegrationTypes.Filter[] = [
                ...(integrationBlock.filters ?? []),
                { columnId, filterName, value },
              ];
              controller.apply({
                type: 'set_node',
                path,
                properties: omit(integrationBlock, 'children'),
                // Warning: here be yolo types
                newProperties: {
                  ...omit(integrationBlock, 'children'),
                  filters,
                },
              });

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
