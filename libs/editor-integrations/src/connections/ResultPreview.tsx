import type { Result } from '@decipad/language-interfaces';
import type { SimpleTableCellType } from '@decipad/editor-types';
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
import { ConnectionTable } from '../integration/ConnectionTable/ConnectionTable';

type ResultPreviewCommonProps = {
  result: Result.Result | undefined;

  name: string;
  onChangeName: (name: string) => void;

  isFirstRowHeader: boolean;
  setFirstRowHeader: (firstRowHeader: boolean) => void;

  onChangeType: (index: number, type: SimpleTableCellType | undefined) => void;
};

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

  onChangeType,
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
      <ConnectionTable tableResult={result as Result.Result<'table'>} />
    </ResultPreviewTableWrapper>
  );
};

const ResultPreviewVariable: FC<ResultPreviewCommonProps> = ({
  result,
  name,
  onChangeName,
  onChangeType,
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
        onChangeType={(type) => onChangeType(0, type)}
        type={result.type}
      />
    </ResultPreviewVariableWrapper>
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
      return <ResultPreviewTable {...props} />;
    default:
      return <ResultPreviewVariable {...props} />;
  }
};
