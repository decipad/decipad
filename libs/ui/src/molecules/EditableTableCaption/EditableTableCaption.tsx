import { isFlagEnabled } from '@decipad/feature-flags';
import {
  useEditorStylesContext,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { Children, FC, PropsWithChildren, useContext } from 'react';
import * as icons from '../../icons';
import { FormulasDrawer, ToggleCollapsed } from '../../organisms';
import { cssVar, display, p16Bold, setCssVar } from '../../primitives';
import { slimBlockWidth, wideBlockWidth } from '../../styles/editor-layout';
import { AvailableSwatchColor, TableStyleContext } from '../../utils';
import { IconPopover } from '../IconPopover/IconPopover';

const tableCaptionWideStyles = css({
  maxWidth: `${wideBlockWidth}px`,
});

const tableCaptionSlimStyles = css({
  maxWidth: `${slimBlockWidth}px`,
});

const tableCaptionInnerStyles = css({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-between',
  gap: '9px',
  lineBreak: 'unset',
});

const tableTitleWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

const tableIconSizeStyles = css({
  display: 'grid',
  width: '16px',
  height: '16px',
});

const placeholderStyles = css(p16Bold, {
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },

  '&::before': {
    ...display,
    ...p16Bold,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: 0.5,
  },
});

const addAViewButtonStyles = css({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  fontWeight: '700',
  '&:hover': {
    opacity: 0.5,
  },
});

const addAViewButtonIconStyles = css({
  width: '16px',
  height: '16px',
  display: 'flex',
  alignItems: 'center',
});

const editableTableCaptionStyles = css(p16Bold);
type EditableTableCaptionProps = PropsWithChildren<{
  onAddDataViewButtonPress: (e: any) => void;
  isForWideTable?: boolean;
  empty?: boolean;
  formulaEditor?: boolean;
  showToggleCollapsedButton?: boolean;
}>;

export const EditableTableCaption: FC<EditableTableCaptionProps> = ({
  empty,
  formulaEditor = true,
  isForWideTable = false,
  onAddDataViewButtonPress,
  children,
  showToggleCollapsedButton = false,
}) => {
  const {
    color,
    icon,
    isCollapsed,
    setIcon,
    setColor,
    setCollapsed,
    hideAddDataViewButton,
  } = useContext(TableStyleContext);

  const { color: defaultColor } = useEditorStylesContext();

  const Icon = icons[icon];
  const EyeIcon = icons.Eye;
  const [caption, ...tableFormulaEditors] = Children.toArray(children);

  return (
    <div css={isForWideTable ? tableCaptionWideStyles : tableCaptionSlimStyles}>
      <div css={tableCaptionInnerStyles}>
        <div css={tableTitleWrapperStyles}>
          <div contentEditable={false} css={tableIconSizeStyles}>
            {useIsEditorReadOnly() ? (
              <Icon />
            ) : (
              <IconPopover
                color={(color ?? defaultColor) as AvailableSwatchColor}
                trigger={
                  <button>
                    <Icon />
                  </button>
                }
                onChangeIcon={setIcon}
                onChangeColor={setColor}
              />
            )}
          </div>
          <div
            aria-placeholder={empty ? 'TableName' : ''}
            aria-roledescription="table name"
            css={[editableTableCaptionStyles, placeholderStyles]}
            spellCheck={false}
          >
            {caption}
          </div>
          {showToggleCollapsedButton && setCollapsed ? (
            <ToggleCollapsed
              setCollapsed={setCollapsed}
              isCollapsed={isCollapsed}
            />
          ) : null}
        </div>
        {hideAddDataViewButton || !isFlagEnabled('DATA_VIEW') ? null : (
          <button
            css={addAViewButtonStyles}
            onMouseDown={onAddDataViewButtonPress}
            contentEditable={false}
          >
            <div css={addAViewButtonIconStyles}>
              <EyeIcon />
            </div>
            add a view
          </button>
        )}
      </div>

      {formulaEditor && !isCollapsed && tableFormulaEditors.length > 0 && (
        <FormulasDrawer>{tableFormulaEditors}</FormulasDrawer>
      )}
    </div>
  );
};
