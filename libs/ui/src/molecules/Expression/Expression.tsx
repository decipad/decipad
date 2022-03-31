import { FC, ReactNode } from 'react';

interface ExpressionProps {
  children: ReactNode;
}

export const Expression = ({ children }: ExpressionProps): ReturnType<FC> => {
  return <div>{children}</div>;
};
