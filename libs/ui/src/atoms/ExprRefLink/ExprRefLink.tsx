import { FC, useMemo } from 'react';

interface ExprRefLinkProps {
  expression: string;
}

interface ExprRefRet {
  link: string;
}

const parseExprRef = (exprRef: string): ExprRefRet => {
  const blockId = exprRef.slice('exprRef_'.length);
  return { link: `#${blockId}` };
};

export const ExprRefLink: FC<ExprRefLinkProps> = ({ expression }) => {
  const { link } = useMemo(() => parseExprRef(expression), [expression]);
  return <a href={link}>Go to definition</a>;
};
