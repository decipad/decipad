/* eslint decipad/css-prop-named-variable: 0 */
import { UserIconKey } from '@decipad/editor-types';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import type { AutocompleteName } from '@decipad/remote-computer';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { Invisible, SegmentButtons } from 'libs/ui/src/shared';
import { Children, FC, ReactNode } from 'react';
import * as icons from '../../../icons';
import { Move, Transpose } from '../../../icons';
import {
  p13Medium,
  p14Regular,
  smallScreenQuery,
  yellow400,
  yellow800,
} from '../../../primitives';
import { Height, editorLayout, scrollbars } from '../../../styles';
import { slimBlockWidth } from '../../../styles/editor-layout';
import { AvailableSwatchColor, TableStyleContext } from '../../../utils';
import { VariableNameSelector } from '../VariableNameSelector/VariableNameSelector';

const dataViewWrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
});

const dataViewControlsStyles = css({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-between',
  gap: '9px',
  lineBreak: 'unset',
});

const titleWrapperWrapperStyles = css({
  maxWidth: `${slimBlockWidth}px`,
  marginBottom: '8px',
});

const titleWrapperStyles = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  lineBreak: 'unset',
  width: 'min-content',
  background: yellow400.hex,
  borderRadius: '6px',
  padding: '2px 8px',
  marginTop: '2px',
});

const iconWrapperStyles = css({
  padding: '4px',
  height: '16px',
  width: '16px',
  marginTop: '0',
  transform: 'translateY(-7%)',
});

const captionStyles = css(p13Medium, {
  color: yellow800.hex,
  minWidth: '1rem',
  whiteSpace: 'nowrap',
});

const buttonRowStyles = css({
  height: Height.ActionButtons,
  display: 'flex',
  flexDirection: 'row',
  gap: '4px',
});

const gutterWidth = '60px';

const dataViewTableStyles = css(p14Regular, {
  tableLayout: 'auto',
  'th, td': {
    padding: '8px',
  },
});

const dataViewAlternateRotationTableStyles = css({
  'th, td': {
    paddingTop: '2px',
    paddingBottom: '2px',
  },
  'td[data-empty]': {
    padding: 0,
  },
});

const dataViewTableWrapperStyles = css(
  {
    transform: `translateX(calc((((100vw - 580px) / 2)) * -1 ))`,
    width: '100vw',
    minWidth: editorLayout.slimBlockWidth,
    paddingBottom: '12px',
    position: 'relative',
    whiteSpace: 'nowrap',
    display: 'flex',
    [smallScreenQuery]: {
      maxWidth: `calc(100vw - ${gutterWidth})`,
      minWidth: '0',
      transform: `translateX(0)`,
    },
  },
  scrollbars.deciInsideNotebookOverflowXStyles
);

const scrollRightOffset = `(((100vw - 1055px) / 2) + 200px)`;

export const tableScroll = css({
  display: 'flex',
  flexDirection: 'row',
  marginLeft: '60px',
  paddingRight: `calc(${scrollRightOffset})`,
  [smallScreenQuery]: {
    paddingRight: '0px',
    marginLeft: '0px',
  },
});

const dataViewTableOverflowStyles = css({
  display: 'inline-block',
  height: '20px',
  minWidth: `calc((100vw - 700px) / 2)`,
});

interface DataViewProps {
  readonly availableVariableNames: AutocompleteName[];
  readonly variableName: string;
  readonly icon: UserIconKey;
  readonly color?: AvailableSwatchColor;
  readonly onChangeVariableName?: (varName: string) => void;
  readonly onChangeIcon?: (newIcon: UserIconKey) => void;
  readonly onChangeColor?: (newColor: AvailableSwatchColor) => void;
  readonly rotate: boolean;
  readonly onRotated: (rotated: boolean) => void;
  readonly alternateRotation: boolean;
  readonly onChangeAlternateRotation: (alternateRotation: boolean) => void;
  children: ReactNode;
  data: ReactNode;
}

export const DataView: FC<DataViewProps> = ({
  availableVariableNames,
  variableName,
  icon,
  color,
  onChangeVariableName = noop,
  onChangeIcon = noop,
  onChangeColor = noop,
  data,
  children,
  rotate,
  onRotated,
  alternateRotation,
  onChangeAlternateRotation,
}): ReturnType<FC> => {
  const [caption, thead, addNewColumnComponent] = Children.toArray(children);
  const readOnly = useIsEditorReadOnly();

  const Icon = icons[icon];

  return (
    <TableStyleContext.Provider
      value={{
        icon,
        color: color as AvailableSwatchColor,
        setIcon: onChangeIcon,
        setColor: onChangeColor,
        hideAddDataViewButton: true,
      }}
    >
      <div
        className={'block-table'}
        css={dataViewWrapperStyles}
        aria-roledescription="data view"
      >
        <div
          css={[dataViewControlsStyles, !readOnly && { marginBottom: '8px' }]}
        >
          <div css={titleWrapperWrapperStyles}>
            <div css={titleWrapperStyles}>
              <div css={iconWrapperStyles}>
                <Icon />
              </div>
              <div css={captionStyles}>{caption}</div>
            </div>
          </div>
          {!readOnly && (
            <VariableNameSelector
              label=""
              variableNames={availableVariableNames}
              selectedVariableName={variableName}
              onChangeVariableName={onChangeVariableName}
              testId="data-view-source"
            />
          )}
          {!readOnly && (
            <div css={buttonRowStyles}>
              {isFlagEnabled('ROTATED_DATA_VIEW') &&
                isFlagEnabled('ALTERNATE_ROTATION_DATA_VIEW') && (
                  <SegmentButtons
                    border
                    variant="default"
                    iconSize="table"
                    buttons={[
                      {
                        children: <Transpose />,
                        tooltip: `Flip`,
                        onClick: () => onRotated(!rotate),
                        testId: 'formula',
                      },
                      {
                        children: <Move />,
                        tooltip: `Drilldown`,
                        onClick: () =>
                          onChangeAlternateRotation(!alternateRotation),
                        testId: 'table',
                      },
                    ]}
                  />
                )}
            </div>
          )}
        </div>
        <div css={dataViewTableWrapperStyles} contentEditable={false}>
          <div css={dataViewTableOverflowStyles} contentEditable={false} />
          <div css={tableScroll}>
            {data ? (
              <table
                css={[
                  dataViewTableStyles,
                  alternateRotation && dataViewAlternateRotationTableStyles,
                ]}
                contentEditable={false}
              >
                <thead>
                  {rotate && !alternateRotation ? (
                    <Invisible>{thead}</Invisible>
                  ) : (
                    thead
                  )}
                </thead>
                <tbody aria-roledescription="data view data">{data}</tbody>
              </table>
            ) : variableName ? (
              <icons.Spinner />
            ) : null}
            {variableName && addNewColumnComponent}
          </div>
        </div>
      </div>
    </TableStyleContext.Provider>
  );
};
