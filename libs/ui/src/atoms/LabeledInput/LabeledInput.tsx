import { FC, ReactNode } from 'react';

export interface MenuItemProps {
  readonly children: ReactNode;
  readonly forId: string;
  readonly text: string;
}

export const LabeledInput: FC<MenuItemProps> = ({ children, forId, text }) => {
  return (
    <div>
      <label htmlFor={forId}>{text}</label>
      {children}
    </div>
  );
};
