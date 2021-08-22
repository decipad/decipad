import {
  MARK_BOLD,
  MARK_CODE,
  MARK_ITALIC,
  MARK_UNDERLINE,
  PortalBody,
} from '@udecode/plate';
import { FC } from 'react';
import { ElementTypeMenu } from './buttons/ElementTypeMenu/ElementTypeMenu';
import { ToggleMarkButton } from './buttons/ToggleMarkButton/ToggleMarkButton';
import { useEditorTooltip } from './hooks/useEditorTooltip';
import { BoldIcon } from './icons/BoldIcon';
import { InlineCodeIcon } from './icons/InlineCodeIcon';
import { ItalicIcon } from './icons/ItalicIcon';
import { UnderlineIcon } from './icons/UnderlineIcon';
import { wrapperStyles } from './styles/wrapper';

export const Tooltip = (): ReturnType<FC> => {
  const { active, ref, currentBlockType, setActive } = useEditorTooltip();

  if (!active) return null;

  return (
    <PortalBody>
      <div ref={ref} css={wrapperStyles}>
        <ElementTypeMenu
          setActive={setActive}
          currentBlockType={currentBlockType}
        />
        <ToggleMarkButton type={MARK_BOLD} icon={<BoldIcon />} divider />
        <ToggleMarkButton type={MARK_ITALIC} icon={<ItalicIcon />} />
        <ToggleMarkButton type={MARK_UNDERLINE} icon={<UnderlineIcon />} />
        <ToggleMarkButton type={MARK_CODE} icon={<InlineCodeIcon />} divider />
      </div>
    </PortalBody>
  );
};
