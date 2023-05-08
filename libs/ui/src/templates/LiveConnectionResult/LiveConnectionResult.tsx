import { Result } from '@decipad/computer';
import {
  ELEMENT_LIVE_DATASET,
  ELEMENT_LIVE_QUERY,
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
  showLiveQueryResults = true,
}) => {
  // const store = useConnectionStore();
  if (element.type === ELEMENT_LIVE_QUERY) {
    console.log('LiveConnectionResult with query', {
      result,
      element,
      showLiveQueryResults,
    });
  }

  // const showResults = useMemo(() => {
  //   if (showLiveQueryResults) return true;

  //   return !element.hideLiveryQueryResults;
  // }, [element.hideLiveryQueryResults, showLiveQueryResults]);

  //console.log('showResults: ', showResults);

  // const showResults = () => {
  //   if (showLiveQueryResults) return true;

  //   return !element.hideLiveryQueryResults;
  //   //r//eturn !store.dbOptions.showQueryResults;

  // };
  // console.log('showLiveQueryResults: ', showLiveQueryResults);

  // console.log('element: ', element);

  // return element.type === ELEMENT_LIVE_QUERY ? (
  //   result && (
  //     <div
  //       css={[
  //         css(code),
  //         showLiveQueryResults ? undefined : hideResults,
  //         !showLiveQueryResults ? isDataSetResult : undefined,
  //       ]}
  //     >
  //       <CodeResult
  //         type={result.type}
  //         value={result.value}
  //         variant="block"
  //         isLiveResult
  //         firstTableRowControls={
  //           <ImportTableRowControls
  //             isFirstRow={!isFirstRowHeaderRow}
  //             toggleFirstRowIsHeader={setIsFirstRowHeader}
  //           />
  //         }
  //         onChangeColumnType={onChangeColumnType}
  //         element={element}
  //       ></CodeResult>
  //     </div>
  //   )
  // ) : (
  //   <DatabaseConnection result={result} />
  // );

  return isDatabaseConnection(element) ? (
    <DatabaseConnection result={result} />
  ) : (
    element.type !== ELEMENT_LIVE_DATASET && result && showLiveQueryResults && (
      <div
        css={[
          css(code),
          // showLiveQueryResults ? undefined : hideResults,
          !showLiveQueryResults ? isDataSetResult : undefined,
        ]}
      >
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
