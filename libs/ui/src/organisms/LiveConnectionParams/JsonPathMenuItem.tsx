import { FC, ReactNode } from 'react';
import { noop } from '@decipad/utils';
import { MenuList } from '../../molecules';
import { MenuItem, TriggerMenuItem } from '../../atoms';

export interface JsonPath {
  label: string;
  fullPathFromRoot: string;
  children: JsonPath[];
}

export interface JsonPathMenuItemProps {
  jsonPaths: JsonPath[];
  onSelect?: (selected: string) => void;
  itemTrigger: ReactNode;
}

export const JsonPathMenuItem: FC<JsonPathMenuItemProps> = ({
  jsonPaths,
  onSelect = noop,
  itemTrigger,
}) => {
  return (
    <MenuList itemTrigger={itemTrigger}>
      {jsonPaths.map((jsonPath, index) => (
        <MenuItem
          key={index}
          onSelect={() => onSelect(jsonPath.fullPathFromRoot)}
        >
          {jsonPath.children.length ? (
            <JsonPathMenuItem
              jsonPaths={jsonPath.children}
              onSelect={onSelect}
              itemTrigger={<TriggerMenuItem>{jsonPath.label}</TriggerMenuItem>}
            />
          ) : (
            <span>{jsonPath.label}</span>
          )}
        </MenuItem>
      ))}
    </MenuList>
  );
};
