import { PlatePlugin, OnChange, getText } from '@udecode/plate';
import { isExpression, parse, Parser } from '@decipad/language';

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
      return;
    }
    const [parsed] = parse([{ id: blockId, source: text }]);
    if (!parsed) {
      return;
    }
    if (parsed.errors.length) {
      return onParserError(parsed.errors[0]);
    }
    if (parsed.solutions.length) {
      return onChange(parsed.solutions[0]);
    }
  },
});
