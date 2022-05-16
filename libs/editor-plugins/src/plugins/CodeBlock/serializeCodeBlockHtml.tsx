import { CodeBlockElement, CodeLineElement } from '@decipad/editor-types';
import { getNodeString, SerializeHtml } from '@udecode/plate';

const serializeCodeLine = (element: CodeLineElement): JSX.Element => {
  return <code>{getNodeString(element)}</code>;
};

export const serializeCodeBlockHtml: SerializeHtml = ({ element }) => {
  const codeElement = element as CodeBlockElement;
  return <pre>{codeElement.children.map(serializeCodeLine)}</pre>;
};
