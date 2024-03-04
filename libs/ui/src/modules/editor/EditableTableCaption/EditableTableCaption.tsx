/* eslint-disable decipad/css-prop-named-variable */
import { css } from '@emotion/react';
import { Children, FC, PropsWithChildren, useContext } from 'react';
import {
  SegmentButtons,
  TextAndIconButton,
  IconPopover,
} from '../../../shared';
import * as userIcons from '../../../icons/user-icons';
import { markTypes } from '../PlotParams/PlotParams';
import { FormulasDrawer } from '../FormulasDrawer/FormulasDrawer';
import {
  cssVar,
  display,
  p14Regular,
  placeholderOpacity,
  getThemeColor,
} from '../../../primitives';
import { Height, codeBlock } from '../../../styles';
import {
  hideOnPrint,
  slimBlockWidth,
  wideBlockWidth,
} from '../../../styles/editor-layout';
import { AvailableSwatchColor, TableStyleContext } from '../../../utils';
import { CreateChartMenu } from '../CreateChartMenu/CreateChartMenu';
import { Formula, Hide, Show, Source, TableRows } from 'libs/ui/src/icons';
import { SegmentButton } from 'libs/ui/src/shared/atoms/SegmentButtons/SegmentButtons';
import { isFlagEnabled } from '@decipad/feature-flags';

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
  height: '100%',
  padding: '0px 8px',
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
});

const tableIconSizeStyles = css({
  flexShrink: 0,
  display: 'grid',
  width: 16,
  height: 16,
});

const buttonRowStyles = css({
  height: Height.ActionButtons,
  display: 'flex',
  flexDirection: 'row',
  gap: '6px',
  alignItems: 'center',
});

const placeholderStyles = css({
  cursor: 'text',
  display: 'flex',
  '&::before': {
    ...display,
    ...p14Regular,
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: placeholderOpacity,
  },
  lineHeight: '24px',
});

const wrapperStyle = css({
  display: 'flex',
  height: '100%',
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
}) => {
  const {
    color,
    icon,
    isCollapsed,
    hideFormulas = true,
    hideCellFormulas = true,
    setIcon,
    setColor,
    setCollapsed,
    setHideFormulas,
    setHideCellFormulas,
  } = useContext(TableStyleContext);

  const Icon = userIcons[icon];
  const childArray = Children.toArray(children);
  const [caption, ...tableFormulaEditors] = childArray;

  const segmentButtons = (
    [
      setHideCellFormulas && isFlagEnabled('VARIABLES_IN_TABLES')
        ? {
            children: <Source />,
            tooltip: `${hideCellFormulas ? 'Show' : 'Hide'} cell formulas`,
            onClick: () => setHideCellFormulas(!hideCellFormulas),
            testId: 'cell-formula',
          }
        : undefined,
      setHideFormulas && {
        children: <Formula />,
        tooltip: `${hideFormulas ? 'Show' : 'Hide'} column formulas`,
        onClick: () =>
          tableFormulaEditors.length !== 0
            ? setHideFormulas(!hideFormulas)
            : null,
        testId: 'formula',
      },
      setCollapsed && {
        children: isCollapsed ? <Show /> : <Hide />,
        tooltip: `${isCollapsed ? 'Show' : 'Hide'} table`,
        onClick: () => setCollapsed(!isCollapsed),
        testId: 'table',
      },
    ] satisfies (SegmentButton | undefined)[]
  ).filter(Boolean) as SegmentButton[];

  return (
    <div css={isForWideTable ? tableCaptionWideStyles : tableCaptionSlimStyles}>
      <div css={[tableCaptionInnerStyles, tableCaptionSlimStyles]}>
        <div
          css={[
            tableTitleWrapperStyles,
            tableVarStyles,
            {
              backgroundColor: color
                ? getThemeColor(color).Background.Subdued
                : cssVar('themeBackgroundSubdued'),
              mixBlendMode: 'luminosity',
            },
          ]}
        >
          <div
            contentEditable={false}
            css={[
              tableIconSizeStyles,
              {
                mixBlendMode: 'luminosity',
              },
            ]}
          >
            {readOnly ? (
              <Icon title={icon} />
            ) : (
              <IconPopover
                color={color as AvailableSwatchColor}
                trigger={
                  <button>
                    <Icon title={icon} />
                  </button>
                }
                onChangeIcon={setIcon}
                onChangeColor={setColor}
              />
            )}
          </div>
          <div
            role="textbox"
            aria-roledescription="table name"
            css={[
              placeholderStyles,
              empty && {
                ':after': {
                  content: '"Name your table"',
                },
              },
              {
                color: color
                  ? getThemeColor(color).Text.Default
                  : cssVar('themeTextDefault'),
              },
            ]}
            spellCheck={false}
            contentEditable={!readOnly}
            data-testid={'table-name-input'}
          >
            {caption}
          </div>
        </div>
        <div css={[buttonRowStyles, hideOnPrint]} contentEditable={false}>
          {!readOnly && (
            <TextAndIconButton
              text="Pivot view"
              iconPosition="left"
              onClick={() => onAddDataViewButtonPress()}
            >
              <TableRows />
            </TextAndIconButton>
          )}
          {!readOnly && onAddChartViewButtonPress && (
            <CreateChartMenu
              onAddChartViewButtonPress={onAddChartViewButtonPress}
            />
          )}
          <div css={wrapperStyle}>
            {segmentButtons.length > 0 && (
              <SegmentButtons
                border
                variant="default"
                iconSize="table"
                buttons={segmentButtons}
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
        {tableFormulaEditors.length > 0 && (
          <FormulasDrawer readOnly={readOnly}>
            {tableFormulaEditors}
          </FormulasDrawer>
        )}
      </div>
    </div>
  );
};
