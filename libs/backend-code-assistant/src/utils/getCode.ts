import { parseStatement, Parser } from '@decipad/remote-computer';
import { debug } from '../debug';
import { unwrapCodeContent } from './unwrapCodeContent';

const formErrorMessage = (error: Parser.ParserError): string =>
  `Parse error at line ${error.line}, char ${error.column}: ${error.message}`;

const removeResultArtifacts = (code: string) =>
  code
    .split('\n')
    .filter((line) => !line.startsWith('==>'))
    .join('\n');

const internalGetCode = (wrappedContent: string): string | undefined => {
  if (!wrappedContent) {
    return wrappedContent;
  }
  const content = removeResultArtifacts(unwrapCodeContent(wrappedContent));
  debug('unwrapped content:', content);
  const parsed = parseStatement(content);
  if (parsed.solution) {
    return content;
  }
  if (parsed.error) {
    throw new Error(formErrorMessage(parsed.error));
  }
  return undefined;
};

const perhapsUnwrapInlineMarkers = (
  content: string | undefined
): string | undefined => {
  if (!content) {
    return content;
  }
  if (content.charAt(0) === '`' && content.charAt(content.length - 1) === '`') {
    return content.substring(1, content.length - 1);
  }
  return content;
};

export const getCode = (wrappedContent: string): string | undefined =>
  perhapsUnwrapInlineMarkers(internalGetCode(wrappedContent));
