import { Result } from '@decipad/computer';
import {
  LiveConnectionElement,
  LiveDataSetElement,
  LiveQueryElement,
  TableCellType,
} from '@decipad/editor-types';
import { useConnectionStore } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { ImportTableRowControls } from '../../molecules';
import { CodeResult, DatabaseConnection } from '../../organisms';
import { code } from '../../primitives';
import { isDatabaseConnection } from '../../utils/isDatabaseConnection';

// to compensate the default padding from each block
const isDataSetResult = css({
  marginTop: '-40px',
});

const hideResults = css({
  display: 'none',
});

interface LiveConnectionResultProps {
  result: Result.Result;
  isFirstRowHeaderRow?: boolean;
  setIsFirstRowHeader?: (is: boolean) => void;
  onChangeColumnType?: (columnIndex: number, type: TableCellType) => void;
  element: LiveConnectionElement | LiveQueryElement | LiveDataSetElement;
  showLiveQueryResults?: boolean;
}

export const LiveConnectionResult: FC<LiveConnectionResultProps> = ({
  result,
  isFirstRowHeaderRow,
  setIsFirstRowHeader = noop,
  onChangeColumnType = noop,
  element,
  showLiveQueryResults = false,
}) => {
  const store = useConnectionStore();

  const showResults = () => {
    if (showLiveQueryResults) return true;

    return store.dbOptions.showResults;
  };

  return isDatabaseConnection(element) ? (
    <DatabaseConnection result={result} />
  ) : (
    result && (
      <div css={[css(code), showResults() ? undefined : hideResults]}>
        <CodeResult
          type={result.type}
          value={result.value}
          variant="block"
          isLiveResult
          firstTableRowControls={
            <ImportTableRowControls
              isFirstRow={!isFirstRowHeaderRow}
              toggleFirstRowIsHeader={setIsFirstRowHeader}
            />
          }
          onChangeColumnType={onChangeColumnType}
          element={element}
        ></CodeResult>
      </div>
    )
  );
};
