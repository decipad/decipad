import { Result } from '@decipad/computer';
import { TableCellType } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { ImportTableRowControls } from '../../molecules';
import { CodeResult } from '../../organisms';
import { smallestDesktop } from '../../primitives';
import { editorLayout } from '../../styles';
import { gutterWidth } from '../../styles/editor-layout';
import { tableControlWidth } from '../../styles/table';

const smallScreenQuery = `@media (max-width: ${smallestDesktop.portrait.width}px)`;

const liveConnectionWrapperStyles = css({
  transform: `translateX(calc((((100vw - 700px) / 2) + ${tableControlWidth}) * -1 ))`,
  width: '100vw',
  minWidth: editorLayout.slimBlockWidth,
  overflowX: 'auto',
  paddingBottom: '12px',
  position: 'relative',
  whiteSpace: 'nowrap',
  left: tableControlWidth,
  display: 'flex',
  [smallScreenQuery]: {
    maxWidth: `calc(100vw - ${gutterWidth})`,
    transform: `translateX(-${tableControlWidth})`,
    minWidth: '0',
  },
});

interface LiveConnectionResultProps {
  result: Result.Result;
  isFirstRowHeaderRow?: boolean;
  setIsFirstRowHeader?: (is: boolean) => void;
  onChangeColumnType?: (columnIndex: number, type: TableCellType) => void;
}

export const LiveConnectionResult: FC<LiveConnectionResultProps> = ({
  result,
  isFirstRowHeaderRow,
  setIsFirstRowHeader = noop,
  onChangeColumnType = noop,
}) => {
  return (
    <div contentEditable={false} css={liveConnectionWrapperStyles}>
      {result && (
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
        ></CodeResult>
      )}
    </div>
  );
};
