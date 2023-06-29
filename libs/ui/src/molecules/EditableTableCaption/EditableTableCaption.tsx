/* eslint decipad/css-prop-named-variable: 0 */
import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { Children, FC, PropsWithChildren, useContext } from 'react';
import { MenuItem, SegmentButtons, TextAndIconButton } from '../../atoms';
import * as icons from '../../icons';
import { FormulasDrawer } from '../../organisms';
import {
  markTypeIcons,
  markTypeNames,
  markTypes,
  shapes,
} from '../../organisms/PlotParams/PlotParams';
import {
  cssVar,
  display,
  p13Medium,
  placeholderOpacity,
  setCssVar,
  strongOpacity,
  transparency,
} from '../../primitives';
import { codeBlock } from '../../styles';
import {
  hideOnPrint,
  slimBlockWidth,
  wideBlockWidth,
} from '../../styles/editor-layout';
import {
  AvailableSwatchColor,
  TableStyleContext,
  swatchesThemed,
} from '../../utils';
import { IconPopover } from '../IconPopover/IconPopover';
import { MenuList } from '../MenuList/MenuList';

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

const tableVarStyles = css(codeBlock.structuredVariableStyles, {
  padding: '4px 8px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  overflowWrap: 'anywhere',
  maxWidth: '174px',
  wordBreak: 'break-word',
  whiteSpace: 'normal',
  '@media print': {
    background: 'unset',
  },
});

const tableTitleWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  textAlign: 'center',
});

const tableIconSizeStyles = css({
  display: 'grid',
  width: 16,
  height: 16,
  mixBlendMode: 'luminosity',
});

const buttonRowStyles = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '4px',
  alignItems: 'center',
});

const placeholderStyles = css(p13Medium, {
  cursor: 'text',
  display: 'flex',
  '&::before': {
    ...display,
    ...p13Medium,
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: placeholderOpacity,
  },
  lineHeight: '24px',
  paddingTop: '2px',
});

const wrapperStyle = css({ display: 'flex', textAlign: 'center' });

const editableTableCaptionStyles = css(p13Medium, {
  ...setCssVar('currentTextColor', cssVar('normalTextColor')),
  mixBlendMode: 'luminosity',
});

const toggleFormulaStyles = (
  hideFormulas: boolean,
  isCollapsed: boolean,
  tableFormulasEditorsLength: number
) => ({
  display:
    hideFormulas || isCollapsed || tableFormulasEditorsLength === 0
      ? 'none'
      : 'block',
});

type EditableTableCaptionProps = PropsWithChildren<{
  onAddDataViewButtonPress: () => void;
  onAddChartViewButtonPress?: (type: typeof markTypes[number]) => void;
  isForWideTable?: boolean;
  empty?: boolean;
  readOnly?: boolean;
  formulaEditor?: boolean;
  showToggleCollapsedButton?: boolean;
}>;

export const shouldShowFormulaDrawer = (
  formulaEditor: any,
  isCollapsed: boolean,
  tableFormulaEditors: any[]
): boolean => !!formulaEditor && !isCollapsed && tableFormulaEditors.length > 0;

export const EditableTableCaption: FC<EditableTableCaptionProps> = ({
  empty,
  isForWideTable = false,
  readOnly = false,
  onAddDataViewButtonPress,
  onAddChartViewButtonPress,
  children,
  showToggleCollapsedButton = false,
}) => {
  const [darkTheme] = useThemeFromStore();
  const baseSwatches = swatchesThemed(darkTheme);
  const {
    color,
    icon,
    isCollapsed,
    hideFormulas = true,
    setIcon,
    setColor,
    setCollapsed,
    setHideFormulas,
    hideAddDataViewButton,
  } = useContext(TableStyleContext);

  const Icon = icons[icon];
  const bubbleColor = color && baseSwatches[color as AvailableSwatchColor];

  const lightBgColor = bubbleColor?.hex || cssVar('strongHighlightColor');
  const darkBgColor = bubbleColor
    ? transparency(bubbleColor, strongOpacity).rgba
    : cssVar('strongHighlightColor');
  const backgroundColor = darkTheme ? darkBgColor : lightBgColor;

  const [caption, ...tableFormulaEditors] = Children.toArray(children);

  return (
    <div css={isForWideTable ? tableCaptionWideStyles : tableCaptionSlimStyles}>
      <div css={[tableCaptionInnerStyles, tableCaptionSlimStyles]}>
        <div
          css={[tableTitleWrapperStyles, tableVarStyles, { backgroundColor }]}
        >
          <div contentEditable={false} css={tableIconSizeStyles}>
            {readOnly ? (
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
            css={[placeholderStyles, editableTableCaptionStyles]}
            spellCheck={false}
            contentEditable={!readOnly}
            data-testid={'table-name-input'}
          >
            {caption}
          </div>
        </div>
        <div css={buttonRowStyles} contentEditable={false}>
          {hideAddDataViewButton || readOnly ? null : (
            <TextAndIconButton
              text="Pivot view"
              iconPosition="left"
              onClick={() => onAddDataViewButtonPress()}
            >
              <icons.TableRows />
            </TextAndIconButton>
          )}
          {hideAddDataViewButton ||
          readOnly ||
          !onAddChartViewButtonPress ? null : (
            <MenuList
              root
              dropdown
              trigger={
                <button
                  data-testid={'create-chart-from-table-button'}
                  css={css([hideOnPrint])}
                >
                  <TextAndIconButton text="Chart" iconPosition="left">
                    <icons.Plot />
                  </TextAndIconButton>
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
                    icon={markTypeIcons[mark]}
                  >
                    <div
                      css={{ minWidth: '160px' }}
                      data-test-id={`create-chart__${mark}`}
                    >
                      {markTypeNames[mark]}
                    </div>
                  </MenuItem>
                );
              })}
            </MenuList>
          )}
          <div css={wrapperStyle}>
            {showToggleCollapsedButton &&
              setCollapsed &&
              !hideAddDataViewButton &&
              setHideFormulas && (
                <SegmentButtons
                  buttons={[
                    {
                      children: <icons.Formula />,
                      tooltip: `${hideFormulas ? 'Show' : 'Hide'} formulas`,
                      onClick: () =>
                        tableFormulaEditors.length !== 0
                          ? setHideFormulas(!hideFormulas)
                          : null,
                      testId: 'formula',
                    },
                    {
                      children: isCollapsed ? <icons.Show /> : <icons.Hide />,
                      tooltip: `${isCollapsed ? 'Show' : 'Hide'} table`,
                      onClick: () => setCollapsed(!isCollapsed),
                      testId: 'table',
                    },
                  ]}
                />
              )}
          </div>
        </div>
      </div>

      <div
        css={toggleFormulaStyles(
          !!hideFormulas,
          !!isCollapsed,
          tableFormulaEditors.length
        )}
      >
        <FormulasDrawer readOnly={readOnly}>
          {tableFormulaEditors}
        </FormulasDrawer>
      </div>
    </div>
  );
};
