import { MyElement, MyEditor } from '@decipad/editor-types';
import { Computer, ProgramBlock } from '@decipad/computer';
import { editorToProgram } from '@decipad/editor-language-elements';
import debounce from 'lodash.debounce';
import { findNode, getNode, isElement } from '@udecode/plate';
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
    const { onChange, apply } = editor;

    const blockProcessor = new BlockProcessor(
      editor,
      computer,
      debounceEditorChangesMs
    );

    // eslint-disable-next-line no-param-reassign
    editor.apply = (op) => {
      if (op.type !== 'remove_node') {
        apply(op);
      }
      for (const path of affectedPaths(op)) {
        const node = getNode(editor, path);
        if (isElement(node)) {
          blockProcessor.DirtyBlocksSet.set(node.id, node);
        }
      }
      if (op.type === 'remove_node') {
        const { node } = op;
        if (isElement(node)) {
          blockProcessor.RemoveNode((node as MyElement).id);
          if (op.path.length > 1) {
            const rootBlockEntry = findNode(editor, {
              at: op.path.slice(0, 1),
            });
            if (rootBlockEntry) {
              const [rootBlock] = rootBlockEntry;
              if (isElement(rootBlock)) {
                blockProcessor.DirtyBlocksSet.set(rootBlock.id, rootBlock);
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
          const oldEntry = findNode(editor, { match: { id: oldId } });
          if (oldEntry) {
            const [oldNode] = oldEntry;
            if (isElement(oldNode)) {
              blockProcessor.DirtyBlocksSet.set(oldNode.id, oldNode);
            }
          }
        }

        {
          const newId = op.newProperties.id as string;
          const newEntry = findNode(editor, { match: { id: newId } });
          if (newEntry) {
            const [newNode] = newEntry;
            if (isElement(newNode)) {
              blockProcessor.DirtyBlocksSet.set(newNode.id, newNode);
            }
          }
        }
      }
      if (op.type === 'remove_node') {
        apply(op);
      }
    };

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

class BlockProcessor {
  private Editor: MyEditor;
  private Computer: Computer;

  private ProgramCache: Map<string, ProgramBlock>;
  public DirtyBlocksSet: Map<string, MyElement>;

  private Computing: Promise<void> | undefined;
  private Next: (() => void) | undefined;

  public MaybeCompute: () => void;

  constructor(
    editor: MyEditor,
    computer: Computer,
    debounceEditorChangesMs: number
  ) {
    this.Editor = editor;
    this.Computer = computer;

    this.ProgramCache = new Map();
    this.DirtyBlocksSet = new Map();

    this.Computing = undefined;
    this.Next = undefined;

    this.MaybeCompute = debounce(this.PushCompute, debounceEditorChangesMs);

    for (const block of editor.children) {
      this.DirtyBlocksSet.set(block.id, block);
    }
  }

  private async Compute() {
    this.RemoveDirtyBlocks();

    const programUpdates = await editorToProgram(
      this.Editor,
      this.DirtyBlocksSet.values(),
      this.Computer
    );

    for (const update of programUpdates) {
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
    for (const blockId of allBlockIds(this.Editor, id)) {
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
