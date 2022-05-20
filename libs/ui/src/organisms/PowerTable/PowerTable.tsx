import { Children, FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import {
  AvailableSwatchColor,
  TableStyleContext,
  UserIconKey,
} from '../../utils';
import { Table } from '../Table/Table';
import { VariableNameSelector } from '../../molecules';

const wrapperStyles = css({
  margin: '0',
  marginBottom: '8px',
  paddingBottom: '6px',
});

const tableStyles = css({
  display: 'grid',
  overflowX: 'auto',
});

interface PowerTableProps {
  readonly availableVariableNames: string[];
  readonly variableName: string;
  readonly icon: UserIconKey;
  readonly color: AvailableSwatchColor;
  readonly onChangeVariableName?: (varName: string) => void;
  readonly onChangeIcon?: (newIcon: UserIconKey) => void;
  readonly onChangeColor?: (newColor: AvailableSwatchColor) => void;
  children: ReactNode;
  data: ReactNode;
}

export const PowerTable: FC<PowerTableProps> = ({
  availableVariableNames,
  variableName,
  icon,
  color,
  onChangeVariableName = noop,
  onChangeIcon = noop,
  onChangeColor = noop,
  data,
  children,
}): ReturnType<FC> => {
  const [caption, thead] = Children.toArray(children);
  return (
    <div>
      <TableStyleContext.Provider
        value={{
          icon,
          color,
          setIcon: onChangeIcon,
          setColor: onChangeColor,
        }}
      >
        <div css={wrapperStyles}>
          {caption}
          <VariableNameSelector
            variableNames={availableVariableNames}
            selectedVariableName={variableName}
            onChangeVariableName={onChangeVariableName}
          />
          <div contentEditable={false} css={tableStyles}>
            <Table>
              <thead>{thead}</thead>
              <tbody>{data}</tbody>
            </Table>
          </div>
        </div>
      </TableStyleContext.Provider>
    </div>
  );
};
