import { TEditor, Value } from '@udecode/plate';

const serialize = (_: string, value: unknown): unknown =>
  typeof value === 'bigint' ? value.toString() : value;

export const serializeDocument = (editor: TEditor<Value>): string => {
  return JSON.stringify({ children: editor.children }, serialize);
};
