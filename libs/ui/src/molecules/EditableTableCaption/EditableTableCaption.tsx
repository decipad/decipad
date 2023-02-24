import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { Children, FC, PropsWithChildren, useContext } from 'react';
import { MenuList } from '..';
import { MenuItem } from '../../atoms';
import * as icons from '../../icons';
import { Chart } from '../../icons';
import { FormulasDrawer, TableButton } from '../../organisms';
import {
  markTypeNames,
  markTypes,
  shapes,
} from '../../organisms/PlotParams/PlotParams';
import {
  cssVar,
  display,
  p13Medium,
  p16Medium,
  placeholderOpacity,
  setCssVar,
} from '../../primitives';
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

const placeholderStyles = css(p16Medium, {
  cursor: 'text',
  display: 'flex',
  '&::before': {
    ...display,
    ...p16Medium,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: placeholderOpacity,
  },
});

const buttonStyles = css({
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderColor')}`,
  backgroundColor: cssVar('tintedBackgroundColor'),

  ':hover, :focus': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '4px',
});

const iconStyles = css({
  width: '12px',
});

const buttonTextStyles = css(p13Medium, {
  whiteSpace: 'nowrap',
  padding: '0 4px',
});

const editableTableCaptionStyles = css(p16Medium);
type EditableTableCaptionProps = PropsWithChildren<{
  onAddDataViewButtonPress: () => void;
  onAddChartViewButtonPress: (type: typeof markTypes[number]) => void;
  isForWideTable?: boolean;
  empty?: boolean;
  readOnly?: boolean;
  formulaEditor?: boolean;
  showToggleCollapsedButton?: boolean;
}>;

export const EditableTableCaption: FC<EditableTableCaptionProps> = ({
  empty,
  formulaEditor = true,
  isForWideTable = false,
  readOnly = false,
  onAddDataViewButtonPress,
  onAddChartViewButtonPress,
  children,
  showToggleCollapsedButton = false,
}) => {
  const {
    color,
    icon,
    isCollapsed,
    hideFormulas,
    setIcon,
    setColor,
    setCollapsed,
    setHideFormulas,
    hideAddDataViewButton,
  } = useContext(TableStyleContext);

  const Icon = icons[icon];
  const [caption, ...tableFormulaEditors] = Children.toArray(children);

  return (
    <div css={isForWideTable ? tableCaptionWideStyles : tableCaptionSlimStyles}>
      <div css={[tableCaptionInnerStyles, tableCaptionSlimStyles]}>
        <div css={tableTitleWrapperStyles}>
          <div contentEditable={false} css={tableIconSizeStyles}>
            {useIsEditorReadOnly() ? (
              <Icon />
            ) : (
              <IconPopover
                color={color as AvailableSwatchColor}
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
            aria-placeholder={empty ? 'Name your table' : ''}
            aria-roledescription="table name"
            css={[editableTableCaptionStyles, placeholderStyles]}
            spellCheck={false}
          >
            {caption}
          </div>
        </div>
        <div css={css({ display: 'inline-flex' })}>
          {showToggleCollapsedButton && setCollapsed ? (
            <TableButton
              setState={setCollapsed}
              isInState={isCollapsed}
              captions={['Show table', 'Hide table']}
              isExpandButton
            />
          ) : null}
          {!hideAddDataViewButton && setHideFormulas ? (
            <TableButton
              setState={setHideFormulas}
              isInState={hideFormulas}
              captions={['Show formulas', 'Hide formulas']}
              isExpandButton
            />
          ) : null}
          {hideAddDataViewButton || readOnly ? null : (
            <TableButton
              onClick={onAddDataViewButtonPress}
              captions={['Create view']}
            />
          )}
          {hideAddDataViewButton || readOnly ? null : (
            <MenuList
              root
              dropdown
              trigger={
                <button css={buttonStyles}>
                  <span css={iconStyles}>{<Chart />}</span>
                  <span css={buttonTextStyles}>Create chart</span>
                </button>
              }
            >
              {markTypes.map((mark) => {
                const type = shapes.includes(mark) ? 'point' : mark;

                return (
                  <MenuItem
                    key={type}
                    onSelect={() => {
                      onAddChartViewButtonPress(mark);
                    }}
                  >
                    <div css={{ minWidth: '160px' }}>{markTypeNames[mark]}</div>
                  </MenuItem>
                );
              })}
            </MenuList>
          )}
        </div>
      </div>

      {formulaEditor && !isCollapsed && tableFormulaEditors.length > 0 && (
        <div css={hideFormulas ? { display: 'none' } : { display: 'block' }}>
          <FormulasDrawer>{tableFormulaEditors}</FormulasDrawer>
        </div>
      )}
    </div>
  );
};
