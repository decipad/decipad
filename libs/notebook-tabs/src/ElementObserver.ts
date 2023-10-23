import {
  EditorObserverMessage,
  ElementKind,
  MyEditor,
  MyElement,
} from '@decipad/editor-types';
import { onSubscribe } from '@decipad/utils';
import { Observable, Subject, filter, finalize } from 'rxjs';
import { getNode, getNodeAncestors, isEditor, isElement } from '@udecode/plate';

export type SpecificObserver<T extends ElementKind> = EditorObserverMessage<
  Extract<MyElement, { type: T }>
>;

export type CallbackObserver<T extends ElementKind> = (
  value: SpecificObserver<T> | 'on-mount'
) => void;

/**
 * Listens to changes on an apply function.
 */
export class ElementObserver {
  private elementObserverPool: Map<
    ElementKind,
    { observer: Observable<EditorObserverMessage>; subsribers: number }
  >;

  private specificElementObserverPool: Map<
    string,
    { observer: Observable<EditorObserverMessage>; subsribers: number }
  >;
  private changeObserver$: Subject<EditorObserverMessage>;

  constructor() {
    this.elementObserverPool = new Map();
    this.specificElementObserverPool = new Map();
    this.changeObserver$ = new Subject();
  }

  /**
   * Overrides the editors 'apply' function
   * to capture changes.
   */
  public OverrideApply(editor: MyEditor) {
    const { apply } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.apply = function ElementOverserverOverride(op) {
      apply(op);

      if (
        Array.isArray(op.path) &&
        op.path.length > 0 &&
        (op.type === 'insert_text' ||
          op.type === 'remove_text' ||
          op.type === 'set_node' ||
          op.type === 'remove_node' ||
          op.type === 'insert_node')
      ) {
        const ancestors = Array.from(getNodeAncestors(editor, op.path));

        // --------- Edge Cases ---------

        // Because set_node on the element node itself (And not on any Leaf children)
        // We must add the element to the array, otherwise only the ancestors (elements above are added)
        if (op.type === 'set_node') {
          const node = getNode<MyElement>(editor, op.path);
          if (node) {
            ancestors.push([node, op.path]);
          }
        }

        // remove_node has already been appplied in :23, so we no longer have access to it.
        // so we must get it from the `op` object itself.
        if (op.type === 'remove_node') {
          if (isElement(op.node)) {
            ancestors.push([op.node as MyElement, op.path]);
          }
        }

        // --------- End Edge Cases ---------

        for (const [node] of ancestors) {
          if (!isEditor(node)) {
            editor.changeObserver$?.next({
              opType: op.type,
              element: node,
            });
          }
        }
      }
    };
  }

  public CreateElementObserver<T extends ElementKind>(
    elementType: T,
    elementId?: string
  ): Observable<SpecificObserver<T>> {
    const observerPool = elementId
      ? this.specificElementObserverPool
      : this.elementObserverPool;

    const mapKey = elementId ?? elementType;

    if (elementId && observerPool.has(elementType)) {
      return observerPool.get(elementType)!.observer as Observable<
        SpecificObserver<typeof elementType>
      >;
    }

    const newObserver = this.changeObserver$.pipe(
      onSubscribe(() => {
        const observer = observerPool.get(mapKey);
        if (observer) {
          observer.subsribers += 1;
          observerPool?.set(mapKey, observer);
        }
      }),
      filter((value): value is SpecificObserver<T> => {
        if (elementId) {
          return (
            value.element.type === elementType && value.element.id === elementId
          );
        }
        return value.element.type === elementType;
      }),
      finalize(() => {
        const observer = observerPool.get(mapKey);
        if (observer) {
          observer.subsribers -= 1;
          if (observer.subsribers <= 0) {
            observerPool.delete(mapKey);
          }
        }
      })
    );

    observerPool.set(mapKey, { observer: newObserver, subsribers: 0 });
    return newObserver;
  }
}
