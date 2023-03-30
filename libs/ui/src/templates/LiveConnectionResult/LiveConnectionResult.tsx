import { Result } from '@decipad/computer';
import {
  ELEMENT_LIVE_CONNECTION,
  ImportElementSource,
  LiveConnectionElement,
  LiveQueryElement,
  TableCellType,
} from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { ImportTableRowControls } from '../../molecules';
import { CodeResult, DatabaseConnection } from '../../organisms';
import { code } from '../../primitives';

interface LiveConnectionResultProps {
  result: Result.Result;
  isFirstRowHeaderRow?: boolean;
  setIsFirstRowHeader?: (is: boolean) => void;
  onChangeColumnType?: (columnIndex: number, type: TableCellType) => void;
  element: LiveConnectionElement | LiveQueryElement;
}

const databaseSources = new Set<ImportElementSource | undefined>([
  'sqlite',
  'postgresql',
  'mysql',
]);

const isDatabaseConnection = (
  element: LiveConnectionElement | LiveQueryElement
): boolean =>
  element.type === ELEMENT_LIVE_CONNECTION &&
  databaseSources.has(element.source);

export const LiveConnectionResult: FC<LiveConnectionResultProps> = ({
  result,
  isFirstRowHeaderRow,
  setIsFirstRowHeader = noop,
  onChangeColumnType = noop,
  element,
}) => {
  return isDatabaseConnection(element) ? (
    <DatabaseConnection result={result} />
  ) : (
    result && (
      <div css={css(code)}>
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
