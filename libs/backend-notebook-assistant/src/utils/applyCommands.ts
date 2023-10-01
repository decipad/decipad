import { AnyElement, Document, MyValue } from '@decipad/editor-types';
import cloneDeep from 'lodash.clonedeep';
import { getCommands } from './getCommands';

export interface AddCommand {
  action: 'add';
  newBlock: AnyElement; // the block to add
}

export interface RemoveCommand {
  action: 'remove';
  blockId: string; // the id of the block to remove
}

export interface ChangeCommand {
  action: 'change';
  oldBlock: AnyElement; // the old version of the block
  newBlock: AnyElement; // the new version of the blocks
}

export type Command = AddCommand | RemoveCommand | ChangeCommand;

export const applyCommands = (
  doc: Document,
  commandsString: string
): Document => {
  const commands = getCommands(commandsString);
  const newDocument = cloneDeep(doc);
  for (const command of commands) {
    switch (command.action) {
      case 'remove': {
        const index = doc.children.findIndex((el) => el.id === command.blockId);
        if (index < 0) {
          throw new Error(`No such block with id ${command.blockId}`);
        }
        newDocument.children.splice(index, 1);
        break;
      }
      case 'change':
      case 'add': {
        const index = doc.children.findIndex(
          (el) => el.id === command.newBlock.id
        );
        if (index >= 0) {
          newDocument.children[index] = command.newBlock as MyValue[number];
        } else {
          newDocument.children.push(command.newBlock as MyValue[number]);
        }
        break;
      }
    }
  }
  return newDocument;
};
