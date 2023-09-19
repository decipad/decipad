import { MyEditor, MyValue, createTPlateEditor } from '@decipad/editor-types';
import { TOperation } from '@udecode/plate';
import cloneDeep from 'lodash.clonedeep';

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

  constructor(id: string, initialState: Array<MyValue>) {
    this.children = [];
    this.SubEditors = [];

    for (const value of initialState) {
      const editor = createTPlateEditor({
        id: `${id}-${this.SubEditors.length}`,
        plugins: [],
        disableCorePlugins: { history: true },
      });

      editor.insertNodes(value);

      // Define getter such that we always return the current reference to
      // editor.children.
      // We do this because Slate uses Immer and the reference to `editor.children`,
      // is not predictable.
      const childrenProxy = {
        get children() {
          return editor.children;
        },
      };

      this.SubEditors.push(editor);
      this.children.push(childrenProxy);
    }
  }

  public TranslateOp(tabIndex: number, _op: TOperation): TOperation {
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

  public CreateTab() {
    throw new Error('Not yet implemented');
  }

  public RemoveTab() {
    throw new Error('Not yet implemented');
  }
}
