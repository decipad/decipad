import { AST, ASTFormatting } from '@decipad/computer';
import { MathJax } from 'better-react-mathjax';
import { FC } from 'react';
import { CodeResultProps } from '../../types';

export const FunctionResult: FC<CodeResultProps<'function'>> = ({ type }) => {
  console.log('FunctionResult', type);
  if (type?.kind === 'function' && type.ast) {
    const asciiMath = ASTFormatting.astToAsciiMath(type.ast);
    if (asciiMath) {
      return (
        <MathJax>
          {'`'}
          {asciiMath}
          {'`'}
        </MathJax>
      );
    }
  }
  return <span>ƒ</span>;
};
