import type { Result } from '@decipad/language-interfaces';
import { useState, type FC } from 'react';
import {
  CodeResult,
  ContentEditableInput,
  LiveCode,
  LoadingIndicator,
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
import { useComputer } from '@decipad/editor-hooks';

type ResultPreviewCommonProps = {
  id: string;
  name: string;
  onChangeName: (name: string) => void;
} & ChangableTableOptions;

type ConcreteResultPreview = ResultPreviewCommonProps & {
  result: Result.Result | undefined;
};

const ResultPreviewPending: FC = () => {
  return <LoadingIndicator />;
};

const ResultPreviewUndefinedResult: FC = () => {
  return <>No result to preview, did you forget to run the integration?</>;
};

const ResultPreviewTable: FC<ConcreteResultPreview> = ({
  result,

  name,
  onChangeName,

  onChangeColumnType,
  onToggleHideColumn,
  onChangeColumnName,
  onCreateColumnFormula,
}) => {
  assert(result != null, 'unreachable');
  assert(result.type.kind === 'table', 'should always be table result');

  const [formulaValue, setFormulaValue] = useState('');

  return (
    <ResultPreviewTableWrapper data-testid="result-preview">
      <LiveCode type="table" meta={[]}>
        <ContentEditableInput value={name} onChange={onChangeName} />
      </LiveCode>
      <form
        onSubmit={(e) => {
          e.preventDefault();

          onCreateColumnFormula('test', formulaValue);
        }}
      >
        <input
          value={formulaValue}
          onChange={(e) => setFormulaValue(e.target.value)}
        />
      </form>
      <ConnectionTable
        type="allow-changes"
        tableResult={result as Result.Result<'table'>}
        onChangeColumnType={onChangeColumnType}
        onToggleHideColumn={onToggleHideColumn}
        onChangeColumnName={onChangeColumnName}
        onCreateColumnFormula={onCreateColumnFormula}
      />
    </ResultPreviewTableWrapper>
  );
};

const ResultPreviewVariable: FC<ConcreteResultPreview> = ({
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
        onChangeType={(type) => onChangeColumnType(name, type)}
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
  const computer = useComputer();
  const result = computer.getBlockIdResult$.use(props.id);

  if (result?.result == null) {
    return <ResultPreviewUndefinedResult />;
  }

  switch (result?.result?.type.kind) {
    case 'pending':
      return <ResultPreviewPending />;
    case 'table':
      return isRectangularTable(result.result) ? (
        <ResultPreviewTable {...props} result={result?.result} />
      ) : (
        <>Non rectangular table</>
      );
    default:
      return <ResultPreviewVariable {...props} result={result?.result} />;
  }
};
