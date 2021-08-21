import { PortalBody } from '@udecode/plate';
import { FC } from 'react';
import { useEditorTooltip } from './hooks/useEditorTooltip';
import { wrapperStyles } from './styles/wrapper';

export const Tooltip = (): ReturnType<FC> => {
  const { active, ref } = useEditorTooltip();

  if (!active) return null;

  return (
    <PortalBody>
      <div ref={ref} css={wrapperStyles}>
        {/* Here goes the tooltip elements */}
      </div>
    </PortalBody>
  );
};
