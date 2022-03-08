import { isExpression, parse, Parser } from '@decipad/language';
import { getText, PlatePlugin } from '@udecode/plate';

interface CreateOnChangePluginOptions {
  blockId: string;
  onChange: (thing: Parser.Solution) => void;
  onParserError: (error: Parser.ParserError) => void;
}

export const createOnChangePlugin = ({
  blockId,
  onChange,
  onParserError,
}: CreateOnChangePluginOptions): PlatePlugin => ({
  onChange: (editor) => () => {
    const text = getText(editor);
    if (!isExpression(text)) {
      return true;
    }
    const [parsed] = parse([{ id: blockId, source: text }]);
    if (!parsed) {
      return true;
    }
    if (parsed.errors.length) {
      onParserError(parsed.errors[0]);
      return true;
    }
    if (parsed.solutions.length) {
      onChange(parsed.solutions[0]);
    }
    return true;
  },
});
