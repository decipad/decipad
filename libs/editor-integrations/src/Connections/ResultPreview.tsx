import { ErrSpec, Result } from '@decipad/computer';
import { SimpleTableCellType, TableCellType } from '@decipad/editor-types';
import { formatError } from '@decipad/format';
import { IntegrationStore, useComputer } from '@decipad/react-contexts';
import {
  CodeResult,
  ContentEditableInput,
  ErrorMessage,
  LiveCode,
  TableColumnMenu,
  cssVar,
  getStringType,
} from '@decipad/ui';
import { FC, useCallback, useMemo, useState } from 'react';

interface ResultPreviewProps {
  result?: Result.Result;
  name: string;
  setName: (n: string) => void;
  setTypeMapping: IntegrationStore['setResultTypeMapping'];
}

export const ResultPreview: FC<ResultPreviewProps> = ({
  result,
  name,
  setName,
  setTypeMapping,
}) => {
  const [foundError, setFoundError] = useState<ErrSpec | null>(null);
  const foundErrorOnce = useCallback(
    (newFound: ErrSpec) => {
      if (foundError) {
        return;
      }
      return setFoundError(newFound);
    },
    [foundError]
  );
  const onChangeColumnType = useCallback(
    (index: number, type: TableCellType | undefined) => {
      if (!type) return;
      setTypeMapping(index, type as SimpleTableCellType);
    },
    [setTypeMapping]
  );

  // Chacnging the type when result is not a table
  const onChangeType = useCallback(
    (type: TableCellType | undefined) => {
      onChangeColumnType(0, type);
    },
    [onChangeColumnType]
  );

  const computer = useComputer();
  const parseUnit = useMemo(
    () => computer.getUnitFromText.bind(computer),
    [computer]
  );

  const [open, setOpen] = useState(false);

  // happens when you return a list of different deci results
  // into a table
  //
  // e.g. Banana = 1
  //      Apple = "1"
  //      (now they are bound to `this` in the block)
  //      return {col1: this}
  if (result?.type.kind === 'materialized-table') {
    const { columnTypes } = result.type;
    columnTypes.forEach((ct) => {
      if (ct.kind === 'type-error') {
        foundErrorOnce(ct.errorCause);
      }
    });
  }

  const shouldDisplayPreview = !foundError && result;
  return (
    <div
      css={[
        {
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          border: `1px solid ${cssVar('highlightColor')}`,
          borderRadius: 12,
          padding: 16,
          height: '100%',
          div: {
            margin: 0,
          },
          ' div > span': {
            maxWidth: 'unset',
            overflow: 'initial',
            whiteSpace: 'normal',
          },
        },
      ]}
    >
      {shouldDisplayPreview && (
        <LiveCode>
          <ContentEditableInput
            value={name}
            onChange={(newValue) => {
              setName(newValue);
            }}
          />
        </LiveCode>
      )}
      <div>
        {shouldDisplayPreview ? (
          <>
            <CodeResult
              type={result.type}
              value={result.value}
              variant="block"
              isLiveResult
              onChangeColumnType={onChangeColumnType}
            />
            {result.type.kind !== 'materialized-table' && (
              <TableColumnMenu
                trigger={<button>Change Type</button>}
                open={open}
                onChangeOpen={setOpen}
                onChangeColumnType={onChangeType}
                isForImportedColumn={true}
                type={getStringType()}
                parseUnit={parseUnit}
              />
            )}
          </>
        ) : foundError != null ? (
          <ErrorMessage
            error={`We found an error while executing: ${formatError(
              'en-US',
              foundError
            )}`}
          />
        ) : (
          'No results to preview. Did you forget to run?'
        )}
      </div>
    </div>
  );
};
