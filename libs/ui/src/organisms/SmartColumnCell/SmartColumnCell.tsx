import { css } from '@emotion/react';
import { Result } from '@decipad/computer';
import { DragEvent, FC, ReactNode, useState } from 'react';
import { cssVar, p12Regular } from '../../primitives';
import { table } from '../../styles';
import { CodeResult } from '../CodeResult/CodeResult';

const resultWrapperStyles = css({
  marginLeft: '1rem',
  userSelect: 'all',
  cursor: 'grab',
  paddingRight: table.cellSidePadding,
});

const grabbingStyles = css({
  cursor: 'grabbing',
});

const smartColumnCellStyles = css(p12Regular, {
  color: cssVar('weakerTextColor'),
  whiteSpace: 'nowrap',
  // padding: '0.25rem 1rem',
  lineHeight: table.cellLineHeight,
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '1fr 0.5fr 0.5fr 1fr',
});

interface SmartColumnCellProps {
  readonly aggregationTypeMenu: ReactNode;
  readonly onDragStart: (e: DragEvent) => void;
  readonly result?: Result.Result;
}

export const SmartColumnCell: FC<SmartColumnCellProps> = ({
  aggregationTypeMenu,
  onDragStart,
  result,
}) => {
  // Drag and drop

  const [grabbing, setGrabbing] = useState(false);

  return (
    <div css={smartColumnCellStyles}>
      <span>&nbsp;</span>
      {aggregationTypeMenu}
      <span
        css={[resultWrapperStyles, grabbing && grabbingStyles]}
        draggable
        onDragStart={(ev) => {
          setGrabbing(true);
          onDragStart(ev);
        }}
        onDragEnd={() => setGrabbing(false)}
      >
        {result && <CodeResult variant="inline" {...result} />}
      </span>
    </div>
  );
};
