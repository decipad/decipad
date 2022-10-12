import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { formatResultPreview } from '@decipad/format';
import { CodeResult } from '../CodeResult/CodeResult';
import { p14Regular } from '../../primitives';

interface NumberProps {
  name: string;
  blockId: string;
  onDragStart: SmartRefDragCallback;
}

export const NumberCatalogItem = ({
  name,
  blockId,
  onDragStart,
}: NumberProps) => {
  const result = useComputer().getBlockIdResult$.use(blockId);

  if (!result?.result) {
    return null;
  }

  const asText = formatResultPreview(result.result);

  return (
    <div
      css={numberItemStyles}
      draggable
      onDragStart={onDragStart({ blockId, asText })}
    >
      <span css={varNameStyles}>{name}</span>{' '}
      <span css={resultStyles}>
        <CodeResult {...result.result} />
      </span>
    </div>
  );
};

const numberItemStyles = css({
  paddingTop: '4px',
  paddingBottom: '4px',
});

const varNameStyles = css({
  ...p14Regular,
  textAlign: 'left',
  verticalAlign: 'top',
  color: '#000',
});

const resultStyles = css({
  ...p14Regular,
  textAlign: 'left',
  verticalAlign: 'top',
  color: '#8ccf1f',
});
