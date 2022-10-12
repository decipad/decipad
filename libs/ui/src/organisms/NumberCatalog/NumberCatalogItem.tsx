import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { formatResultPreview } from '@decipad/format';
import { CodeResult } from '../CodeResult/CodeResult';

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
  textAlign: 'left',
  verticalAlign: 'top',
  fontSize: '14px',
  fontFamily: 'Inter',
  letterSpacing: '-0.800000011920929%',
  lineHeight: '136.00000143051147%',
  fontWeight: 800,
  color: '#000',
});

const resultStyles = css({
  textAlign: 'left',
  verticalAlign: 'top',
  fontSize: '14px',
  fontFamily: 'Inter',
  letterSpacing: '-0.800000011920929%',
  lineHeight: '136.00000143051147%',
  fontWeight: 800,
  color: '#8ccf1f',
});
