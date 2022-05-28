import { FC } from 'react';
import { DataGroup } from '../../types';
import { Element as GroupElement } from '../../utils/treeToTable';
import { HeaderProps, SmartProps } from '../PowerTableDataLayout';

interface PowerTableDataGroupProps {
  group: GroupElement<DataGroup>[];
  Header: FC<HeaderProps>;
  Smart: FC<SmartProps>;
}

export const PowerTableDataGroup: FC<PowerTableDataGroupProps> = ({
  group,
  Header,
  Smart,
}: PowerTableDataGroupProps) => {
  return (
    <>
      {group.map((element, index) =>
        element.elementType === 'group' ? (
          <Header
            key={index}
            type={element.type}
            value={element.value}
            rowSpan={element.rowspan}
            colSpan={element.colspan}
          />
        ) : (
          <Smart columns={element.children} />
        )
      )}
    </>
  );
};
