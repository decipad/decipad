/* eslint-disable decipad/css-prop-named-variable */
import { css } from '@emotion/react';
import { Children, FC, PropsWithChildren, useContext } from 'react';
import * as icons from '../../../icons';
import {
  IconPopover,
  SegmentButtons,
  TableToolbar,
  TextAndIconButton,
} from '../../../shared';
import { Height } from '../../../styles';
import {
  hideOnPrint,
  slimBlockWidth,
  wideBlockWidth,
} from '../../../styles/editor-layout';
import { AvailableSwatchColor, TableStyleContext } from '../../../utils';
import { CreateChartMenu } from '../CreateChartMenu/CreateChartMenu';
import { FormulasDrawer } from '../FormulasDrawer/FormulasDrawer';
import { markTypes } from '../PlotParams/PlotParams';

const tableCaptionWideStyles = css({
  maxWidth: `${wideBlockWidth}px`,
});

const tableCaptionSlimStyles = css({
  maxWidth: `${slimBlockWidth}px`,
});

const buttonRowStyles = css({
  height: Height.ActionButtons,
  display: 'flex',
  flexDirection: 'row',
  gap: '6px',
  alignItems: 'center',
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
  const childArray = Children.toArray(children);
  const [caption, ...tableFormulaEditors] = childArray;

  const actions = (
    <div css={[buttonRowStyles, hideOnPrint]} contentEditable={false}>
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
        <CreateChartMenu
          onAddChartViewButtonPress={onAddChartViewButtonPress}
        />
      )}
      <div css={wrapperStyle}>
        {showToggleCollapsedButton &&
          setCollapsed &&
          !hideAddDataViewButton &&
          setHideFormulas && (
            <SegmentButtons
              border
              variant="default"
              iconSize="table"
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
  );

  return (
    <>
      <TableToolbar
        actions={actions}
        isForWideTable={isForWideTable}
        readOnly={readOnly}
        icon={icon}
        color={color}
        caption={caption}
        empty={empty}
        iconPopover={
          readOnly ? undefined : (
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
          )
        }
      />

      <div
        css={isForWideTable ? tableCaptionWideStyles : tableCaptionSlimStyles}
      >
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
    </>
  );
};
