/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable no-plusplus */
import {
  MyEditor,
  MyElement,
  MyPlatePlugin,
  MyValue,
  createTPlateEditor,
} from '@decipad/editor-types';
import { TEditor, TOperation, getNode } from '@udecode/plate';
import cloneDeep from 'lodash.clonedeep';
import { Subject } from 'rxjs';
import { Path } from 'slate';
import InitialNotebook from './InitialNotebook';

/**
 * Editor Controller Class
 *
 * Responsible for controlling the various sub editors (one for each tab),
 * and managing docsync across the entire document, and computer updated.
 *
 * It mimics some slate editor interfaces to allow for easier migration,
 * and similiar patterns.
 *
 * Important, the `children` object is shared between the controller and the sub editors.
 * This means its shared state (but should not be changed by this class).
 */
export class EditorController {
  public children: Array<{ children: MyValue }>;
  public SubEditors: Array<MyEditor>;
  public NotebookId: string;

  public Apply: Subject<TOperation>;
  public OnChange: Subject<undefined>;

  private EditorPlugins: Array<MyPlatePlugin>;

  constructor(
    id: string,
    initialState: Array<MyValue>,
    editorPlugins: Array<MyPlatePlugin>
  ) {
    this.children = [];
    this.SubEditors = [];
    this.NotebookId = id;
    this.EditorPlugins = editorPlugins;

    this.Apply = new Subject();
    this.OnChange = new Subject();

    this.ApplyState(initialState);
  }

  /**
   * Applies state to sub editors, if sub editors don't exist
   * then it creates them.
   */
  public ApplyState(state: Array<MyValue>) {
    for (let i = 0; i < state.length; i++) {
      let editor = this.SubEditors.at(i);
      if (!editor) {
        editor = createTPlateEditor({
          id: `${this.NotebookId}-${i}`,
          plugins: this.EditorPlugins,
          disableCorePlugins: { history: true },
        });
      }

      // Makes sure that editor children is empty
      editor.children = [] as unknown as MyValue;
      editor.onChange();

      editor.insertNodes(state[i]);

      // Define getter such that we always return the current reference to
      // editor.children.
      // We do this because Slate uses Immer and the reference to `editor.children`,
      // is not predictable.
      const childrenProxy = {
        get children() {
          return editor!.children;
        },
      };

      const { apply, onChange } = editor;

      editor.apply = (op) => {
        const translatedOp = this.TranslateOpUp(i, op);
        this.Apply.next(translatedOp);
        apply(op);
      };

      editor.onChange = () => {
        this.OnChange.next(undefined);
        onChange();
      };

      this.SubEditors.push(editor);
      this.children.push(childrenProxy);
    }
  }

  public ApplyOp(_op: TOperation): void {
    const [tab, op] = this.TranslateOpDown(_op);

    this.SubEditors[tab].apply(op);
  }

  /**
   * Hacky. Editor Controller is not an editor itself.
   * so we need some wrapper for plate functions.
   *
   * @see https://github.com/udecode/plate/blob/main/packages/slate/src/interfaces/node/getNode.ts
   * It only requires 'children', which we do have.
   */
  public GetNode(path: Path): MyElement | null {
    return getNode<MyElement>(this as unknown as TEditor, path);
  }

  /**
   * Take a sub editor operation, and add tabIndex to it to create a
   * global operation docsync can use.
   */
  public TranslateOpUp(tabIndex: number, _op: TOperation): TOperation {
    if (tabIndex < 0) {
      throw new Error('You should only provide index values');
    }

    const op = cloneDeep(_op);
    if (op.type === 'set_selection') {
      op.properties?.focus?.path.unshift(tabIndex);
      op.properties?.anchor?.path.unshift(tabIndex);

      op.newProperties?.focus?.path.unshift(tabIndex);
      op.newProperties?.anchor?.path.unshift(tabIndex);

      return op;
    }

    op.path.unshift(tabIndex);

    if (op.type === 'move_node') {
      op.newPath.unshift(tabIndex);
    }

    return op;
  }

  /**
   * Take a docsync operation, and return which sub editor it should
   * be applied to, as well as the operation translated
   */
  public TranslateOpDown(_op: TOperation): [number, TOperation] {
    const op = cloneDeep(_op);
    if (op.type === 'set_selection') {
      const tabIndex = op.properties?.focus?.path.shift();
      if (tabIndex == null) throw new Error('Path length cannot be 0');

      op.properties?.anchor?.path.shift();

      op.newProperties?.focus?.path.shift();
      op.newProperties?.anchor?.path.shift();

      return [tabIndex, op];
    }

    const tabIndex = op.path.shift();
    if (tabIndex == null) throw new Error('Path length cannot be 0');

    if (op.type === 'move_node') {
      op.newPath.shift();
    }

    return [tabIndex, op];
  }

  public TranslatePathUp(tabIndex: number, _path: Path): Path {
    const path = cloneDeep(_path);
    path.unshift(tabIndex);
    return path;
  }

  public TranslatePathDown(_path: Path): [number, Path] {
    const path = cloneDeep(_path);
    if (path.length === 0) {
      throw new Error('Path should have at least one element');
    }

    const tab = path.shift();
    return [tab!, path];
  }

  public EnsureInitialDoc(): void {
    if (
      this.SubEditors.length === 1 &&
      this.SubEditors[0].children.length <= 1
    ) {
      console.log(this);
      this.ApplyState([InitialNotebook] as Array<MyValue>);
    }
  }

  public CreateTab() {
    throw new Error('Not yet implemented');
  }

  public RemoveTab() {
    throw new Error('Not yet implemented');
  }
}
