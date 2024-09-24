import type { Result } from '@decipad/language-interfaces';
import type { FC } from 'react';
import {
  CodeResult,
  ContentEditableInput,
  LiveCode,
  LoadingIndicator,
  Toggle,
  VariableTypeMenu,
} from '@decipad/ui';
import { Settings } from 'libs/ui/src/icons';
import {
  ChangeVariableTypeButton,
  ResultPreviewTableWrapper,
  ResultPreviewVariableWrapper,
} from './styles';
import { assert } from '@decipad/utils';
import {
  ChangableTableOptions,
  ConnectionTable,
} from '../integration/ConnectionTable/ConnectionTable';

type ResultPreviewCommonProps = {
  result: Result.Result | undefined;

  name: string;
  onChangeName: (name: string) => void;

  isFirstRowHeader: boolean;
  setFirstRowHeader: (firstRowHeader: boolean) => void;
} & ChangableTableOptions;

const ResultPreviewPending: FC = () => {
  return <LoadingIndicator />;
};

const ResultPreviewUndefinedResult: FC = () => {
  return <>No result to preview, did you forget to run the integration?</>;
};

const ResultPreviewTable: FC<ResultPreviewCommonProps> = ({
  result,

  isFirstRowHeader,
  setFirstRowHeader,

  name,
  onChangeName,

  onChangeColumnType,
  onToggleHideColumn,
  onChangeColumnName,
}) => {
  assert(result != null, 'unreachable');
  assert(result.type.kind === 'table', 'should always be table result');

  return (
    <ResultPreviewTableWrapper data-testid="result-preview">
      <div>
        <label>Use first row as header</label>
        <Toggle
          variant="toggle"
          active={isFirstRowHeader}
          onChange={setFirstRowHeader}
        />
      </div>
      <LiveCode type="table" meta={[]}>
        <ContentEditableInput value={name} onChange={onChangeName} />
      </LiveCode>
      <ConnectionTable
        type="allow-changes"
        tableResult={result as Result.Result<'table'>}
        onChangeColumnType={onChangeColumnType}
        onToggleHideColumn={onToggleHideColumn}
        onChangeColumnName={onChangeColumnName}
      />
    </ResultPreviewTableWrapper>
  );
};

const ResultPreviewVariable: FC<ResultPreviewCommonProps> = ({
  result,
  name,
  onChangeName,
  onChangeColumnType,
}) => {
  assert(result != null, 'unreachable');

  return (
    <ResultPreviewVariableWrapper>
      <LiveCode type="table" meta={[]}>
        <ContentEditableInput value={name} onChange={onChangeName} />
      </LiveCode>
      <CodeResult {...result} variant="block" isResultPreview isLiveResult />
      <VariableTypeMenu
        trigger={
          <ChangeVariableTypeButton>
            <span data-testid="type-picker-button">
              <Settings />
            </span>
            <span>Settings</span>
          </ChangeVariableTypeButton>
        }
        onChangeType={(type) => onChangeColumnType(0, type)}
        type={result.type}
      />
    </ResultPreviewVariableWrapper>
  );
};

const isRectangularTable = (result: Result.Result): boolean => {
  if (result.type.kind !== 'table') {
    return false;
  }

  const columnKinds = result.type.columnTypes.map((c) => c.kind);

  return columnKinds.every(
    (c) =>
      c !== 'column' &&
      c !== 'table' &&
      c !== 'materialized-column' &&
      c !== 'materialized-table'
  );
};

export const ResultPreview: FC<ResultPreviewCommonProps> = (props) => {
  if (props.result == null) {
    return <ResultPreviewUndefinedResult />;
  }

  switch (props.result.type.kind) {
    case 'pending':
      return <ResultPreviewPending />;
    case 'table':
      return isRectangularTable(props.result) ? (
        <ResultPreviewTable {...props} />
      ) : (
        <>Non rectangular table</>
      );
    default:
      return <ResultPreviewVariable {...props} />;
  }
};
