import { getText, TDescendant, Decorate, getPointBefore } from '@udecode/plate';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { BasePoint, NodeEntry, Path, Range } from 'slate';
import { Computer } from '@decipad/language';
import { DECORATE_CODE_VARIABLE, DECORATE_MENU_ANCHOR } from '../../constants';
import { getVariableRanges } from './getVariableRanges';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';

export const decorateCodeLine =
  (computer: Computer): Decorate =>
  (editor) => {
console.log('XXXXXXXXXXXx 2')

    const autoCompleteMenuAnchorDecoration =  ([
      _,
      path,
    ]: NodeEntry<TDescendant>): Range[] => {
      const {selection} = editor;

      if(selection?.focus?.path && Path.isCommon(path, selection.focus.path)){
        const start = getPointBefore(editor, selection.focus, {unit: 'word'});
        const r = start ? [{
          anchor: start,
          focus: start as BasePoint,
          [DECORATE_MENU_ANCHOR]: true,
        }] : [{
          anchor: selection.focus,
          focus: selection.focus,
          [DECORATE_MENU_ANCHOR]: true,
        }];
        return r;
      }
      return [];
    };
    const syntaxErrorDecorations = ([
      node,
      path,
    ]: NodeEntry<TDescendant>): Range[] => {
      const lineResult = computer.results.getValue().blockResults[node.id];
      if (!lineResult) {
        return [];
      }
      return getSyntaxErrorRanges(path, lineResult);
    };

    const variableDecorations = ([
      node,
      path,
    ]: NodeEntry<TDescendant>): Range[] => {
      return getVariableRanges(getText(editor, path), path, node.id).map(
        (range) => ({
          ...range,
          [DECORATE_CODE_VARIABLE]: true,
        })
      );
    };



    return (entry: NodeEntry<TDescendant>) => {
      const [node] = entry;
      if (node.type !== ELEMENT_CODE_LINE) {
        return [];
      }

      return syntaxErrorDecorations(entry)
        .concat(variableDecorations(entry))
        .concat(autoCompleteMenuAnchorDecoration(entry));
    };
  };
