/* eslint-disable no-param-reassign */
/* eslint-disable import/no-mutable-exports */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-underscore-dangle */
import {
  MyElement,
  MyEditor,
  TabEditor,
  MainEditor,
  EditorController,
} from '@decipad/editor-types';
import { Computer, Program, ProgramBlock } from '@decipad/computer';
import { editorToProgram } from '@decipad/editor-language-elements';
import debounce from 'lodash.debounce';
import { TOperation, findNode, getNode, isElement } from '@udecode/plate';
import { editorStatsStore } from '@decipad/react-contexts';
import { affectedPaths } from './affectedPaths';
import { allBlockIds } from './allBlockIds';

const DEBFAULT_DEBOUNCE_UPDATE_COMPUTER_MS = 500;

export interface WithUpdateComputerOverrideOptions {
  debounceEditorChangesMs?: number;
}

export const withUpdateComputerOverride =
  (
    computer: Computer,
    {
      debounceEditorChangesMs = DEBFAULT_DEBOUNCE_UPDATE_COMPUTER_MS,
    }: WithUpdateComputerOverrideOptions = {}
  ) =>
  (editor: MyEditor) => {
    const { onChange } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      blockProcessor.MaybeCompute();
      onChange();
    };

    // push statistics from computer into the notebook state
    computer.stats.computerRequestStat$.subscribe((newStats) => {
      editorStatsStore.getState().pushComputerRequestStat(newStats);
    });
    computer.stats.computerExpressionResultStat$.subscribe((newStats) => {
      editorStatsStore.getState().pushComputerExpressionResultStat(newStats);
    });

    blockProcessor.MaybeCompute();

    return editor;
  };

export class BlockProcessor {
  private Controller: EditorController;
  private Computer: Computer;

  private ProgramCache: Map<string, ProgramBlock>;
  public DirtyBlocksSet: Map<string, MyElement>;

  private Computing: Promise<void> | undefined;
  private Next: (() => void) | undefined;

  public MaybeCompute: () => void;

  constructor(
    controller: EditorController,
    computer: Computer,
    debounceEditorChangesMs: number
  ) {
    this.Controller = controller;
    this.Computer = computer;

    this.ProgramCache = new Map();
    this.DirtyBlocksSet = new Map();

    this.Computing = undefined;
    this.Next = undefined;

    this.MaybeCompute = debounce(this.PushCompute, debounceEditorChangesMs);

    const { apply, onChange } = controller;

    controller.apply = (op) => {
      apply.bind(controller)(op);
      this.EditorOverride(op);
    };

    controller.onChange = () => {
      onChange.bind(controller)();
      this.MaybeCompute();
    };
  }

  public SetAllBlocksDirty() {
    for (const tab of this.Controller.children) {
      for (const block of tab.children) {
        this.DirtyBlocksSet.set(block.id, block);
      }
    }
  }

  private async Compute() {
    this.RemoveDirtyBlocks();

    const wholeProgram: Program = [];

    for (const editor of this.Controller.SubEditors) {
      const programUpdates = await editorToProgram(
        editor,
        this.DirtyBlocksSet.values(),
        this.Computer
      );
      wholeProgram.push(...programUpdates);
    }

    for (const update of wholeProgram) {
      this.ProgramCache.set(update.id, update);
    }

    this.Computer.pushCompute({
      program: Array.from(this.ProgramCache.values()),
    });
    this.DirtyBlocksSet = new Map();
  }

  /**
   * If `PushCompute` is called whilst the computer is still computing.
   * we have to wait until it is finished.
   *
   * We use the variable `this.Next` to keep track of the callback that needs
   * to be executed in this case.
   */
  private PushCompute() {
    if (this.Computing != null) {
      this.Next = this.PushCompute;
      return;
    }

    this.Computing = this.Compute().finally(() => {
      this.Computing = undefined;
      if (!this.Next) return;

      const n = this.Next;
      this.Next = undefined;
      n();
    });
  }

  private RemoveDirtyBlocks() {
    for (const el of this.DirtyBlocksSet.values()) {
      this.ProgramCache.delete(el.id);
    }
    for (const [id, block] of this.ProgramCache.entries()) {
      if (
        block.isArtificial &&
        block.artificiallyDerivedFrom != null &&
        this.DirtyBlocksSet.has(block.artificiallyDerivedFrom)
      ) {
        this.ProgramCache.delete(id);
      }
    }
  }

  public RemoveNode(id: string) {
    for (const editor of this.Controller.SubEditors) {
      for (const blockId of allBlockIds(editor, id)) {
        this.ProgramCache.delete(blockId);
        this.DirtyBlocksSet.delete(blockId);
        for (const [nodeId, block] of this.ProgramCache.entries()) {
          if (
            block.type === 'identified-block' &&
            block.isArtificial &&
            block.artificiallyDerivedFrom === blockId
          ) {
            this.RemoveNode(nodeId);
          }
        }
      }
    }
  }

  public EditorOverride(op: TOperation) {
    for (const path of affectedPaths(op)) {
      // Tab editor, skip
      if (path.length <= 1) continue;

      const tab = path.shift();
      if (tab == null) throw new Error();

      const node = getNode(this.Controller.SubEditors[tab], path);
      if (isElement(node)) {
        this.DirtyBlocksSet.set(node.id, node);
      }
    }
    return;
    // TODO. This the rest.

    if (op.type === 'remove_node') {
      const { node } = op;
      if (isElement(node)) {
        this.RemoveNode((node as MyElement).id);
        if (op.path.length > 1) {
          const rootBlockEntry = findNode(this.Editor, {
            at: op.path.slice(0, 1),
          });
          if (rootBlockEntry) {
            const [rootBlock] = rootBlockEntry;
            if (isElement(rootBlock)) {
              this.DirtyBlocksSet.set(rootBlock.id, rootBlock as MyElement);
            }
          }
        }
      }
    } else if (
      op.type === 'set_node' &&
      'id' in op.newProperties &&
      'id' in op.properties &&
      op.newProperties.id !== op.properties.id &&
      op.path.length > 0
    ) {
      {
        const oldId = op.properties.id as string;
        const oldEntry = findNode(this.Editor, { match: { id: oldId } });
        if (oldEntry) {
          const [oldNode] = oldEntry;
          if (isElement(oldNode)) {
            this.DirtyBlocksSet.set(oldNode.id, oldNode as MyElement);
          }
        }
      }

      {
        const newId = op.newProperties.id as string;
        const newEntry = findNode(this.Editor, { match: { id: newId } });
        if (newEntry) {
          const [newNode] = newEntry;
          if (isElement(newNode)) {
            this.DirtyBlocksSet.set(newNode.id, newNode as MyElement);
          }
        }
      }
    }
  }
}
