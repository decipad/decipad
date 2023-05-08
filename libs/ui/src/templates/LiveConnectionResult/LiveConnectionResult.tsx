import { Result } from '@decipad/computer';
import {
  ELEMENT_LIVE_DATASET,
  LiveConnectionElement,
  LiveDataSetElement,
  LiveQueryElement,
  TableCellType,
} from '@decipad/editor-types';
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

interface LiveConnectionResultProps {
  result: Result.Result;
  isFirstRowHeaderRow?: boolean;
  setIsFirstRowHeader?: (is: boolean) => void;
  onChangeColumnType?: (columnIndex: number, type: TableCellType) => void;
  element: LiveConnectionElement | LiveQueryElement | LiveDataSetElement;
  showLiveQueryResults?: boolean;
  overrideStyles?: boolean;
}

export const LiveConnectionResult: FC<LiveConnectionResultProps> = ({
  result,
  isFirstRowHeaderRow,
  setIsFirstRowHeader = noop,
  onChangeColumnType = noop,
  element,
  showLiveQueryResults = true,
  overrideStyles = true,
}) => {
  return isDatabaseConnection(element) ? (
    <DatabaseConnection result={result} />
  ) : element.type !== ELEMENT_LIVE_DATASET && showLiveQueryResults ? (
    result && (
      <div css={[css(code), overrideStyles ? isDataSetResult : undefined]}>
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
  ) : null;
};
