import {
  MARK_BOLD,
  MARK_CODE,
  MARK_ITALIC,
  MARK_UNDERLINE,
  MARK_STRIKETHROUGH,
  MARK_HIGHLIGHT,
} from '@decipad/editor-types';
import { icons } from '@decipad/ui';
import { css, CSSObject } from '@emotion/react';
import { PortalBody } from '@udecode/plate';
import { dequal } from 'dequal';
import { Opacity } from 'libs/ui/src/primitives';
import { FC, useEffect, useRef, useState } from 'react';
import { ElementTypeMenu } from './buttons/ElementTypeMenu/ElementTypeMenu';
import { ToggleMarkButton } from './buttons/ToggleMarkButton/ToggleMarkButton';
import { useEditorTooltip } from './hooks/useEditorTooltip';
import { wrapperStyles } from './styles/wrapper';

const iconWrapper = css({
  width: '16px',
  height: '16px',
});

const toolTipMarks = [
  {
    type: MARK_BOLD,
    icon: (
      <div css={iconWrapper}>
        <icons.Bold />
      </div>
    ),
    divider: true,
  },
  {
    type: MARK_ITALIC,
    icon: (
      <div css={iconWrapper}>
        <icons.Italic />
      </div>
    ),
    divider: false,
  },
  {
    type: MARK_UNDERLINE,
    icon: (
      <div css={iconWrapper}>
        <icons.Underline />
      </div>
    ),
    divider: false,
  },
  {
    type: MARK_STRIKETHROUGH,
    icon: (
      <div css={iconWrapper}>
        <icons.Strikethrough />
      </div>
    ),
    divider: false,
  },
  {
    type: MARK_HIGHLIGHT,
    icon: (
      <div css={iconWrapper}>
        <icons.Highlight />
      </div>
    ),
    divider: true,
  },
  {
    type: MARK_CODE,
    icon: (
      <div css={iconWrapper}>
        <icons.Code />
      </div>
    ),
    divider: false,
  },
];

const opaque: Opacity = 1;

const activeStyles = css({
  opacity: opaque,
});

interface Position {
  left: string;
  top: string;
}

export const Tooltip = (): ReturnType<FC> => {
  const ref = useRef<HTMLDivElement>(null);
  const { isActive, currentBlockType, position } = useEditorTooltip();
  const [wrapperPos, setWrapperPos] = useState<
    Position | undefined | null | false
  >();

  useEffect(() => {
    const pos = isActive &&
      ref.current &&
      position && {
        left: `${Math.round(position.left - ref.current.offsetHeight)}px`,
        top: `${Math.round(position.top - ref.current.offsetWidth / 2)}px`,
      };
    console.log({ pos, isActive });
    if (!dequal(pos, wrapperPos)) {
      setWrapperPos(pos);
    }
  }, [isActive, position, wrapperPos]);

  if (!isActive) return null;

  const cssss = [
    wrapperStyles,
    isActive && activeStyles,
    wrapperPos && css(wrapperPos as CSSObject),
  ];
  console.log({ cssss });

  return (
    <PortalBody>
      <div
        ref={ref}
        css={[
          wrapperStyles,
          isActive && activeStyles,
          wrapperPos && css(wrapperPos as CSSObject),
        ]}
      >
        <ElementTypeMenu currentBlockType={currentBlockType} />
        {toolTipMarks.map((m) => (
          <ToggleMarkButton key={m.type} {...m} />
        ))}
      </div>
    </PortalBody>
  );
};
