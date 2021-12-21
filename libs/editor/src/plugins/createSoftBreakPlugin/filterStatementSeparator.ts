import {
  BracketCounter,
  doSeparateStatement,
  tokenize,
} from '@decipad/language';
import { AnyObject, TEditor, TNode } from '@udecode/plate';
import { Node, NodeEntry } from 'slate';

export const filterStatementSeparator =
  (editor: TEditor<AnyObject>) =>
  (entry: NodeEntry<TNode>): boolean => {
    const cursor =
      editor.selection?.anchor.offset == null
        ? undefined
        : editor.selection?.anchor.offset;

    const openCounter = new BracketCounter();
    const nText = Node.string(entry[0]);

    // This function runs "onKeyPress", before the newline has been added to the text, so it needs
    // to be added at the cursor position.
    const text = `${nText.slice(0, cursor)}\n${nText.slice(cursor)}`;

    const statementSep = tokenize(text).some((tok, index, tokens) => {
      openCounter.feed(tok);
      const sep = doSeparateStatement({
        tok,
        nextTok: tokens[index + 1],
        prevTok: tokens[index - 1],
        openCounter,
      });
      return sep;
    }, false);

    return !statementSep;
  };
