import { CodeBlockElement, CodeLineElement } from '../../utils/elements';

function codeLineToCode(line: CodeLineElement): string {
  return line && line.children
    ? line.children.map((textChild) => textChild.text).join('')
    : '';
}

export function codeBlockToCode(codeBlock: CodeBlockElement): string {
  return codeBlock.children.map(codeLineToCode).join('\n');
}
