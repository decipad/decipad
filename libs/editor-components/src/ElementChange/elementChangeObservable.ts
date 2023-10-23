import {
  ElementKind,
  MyElement,
  EditorObserverMessage,
  ELEMENT_COLUMNS,
} from '@decipad/editor-types';
import { useCallback, useEffect, useState } from 'react';
import { useEditorController } from '@decipad/notebook-tabs';

export type SpecificObserver<T extends ElementKind> = EditorObserverMessage<
  Extract<MyElement, { type: T }>
>;

export type CallbackObserver<T extends ElementKind> = (
  value: SpecificObserver<T> | 'on-mount'
) => void;

/**
 * React hook to observer change in a type of element, or a specific element.
 * Life cycle fully managed, so no need to unsubscribe.
 *
 * Note: For better performance, use `useCallback` on the callback
 */
export function useElementObserver<T extends ElementKind>(
  callback: CallbackObserver<T>,
  elementType: T,
  elementId?: string
): void {
  const controller = useEditorController();

  useEffect(() => {
    const observer = controller.ElementObserver.CreateElementObserver(
      elementType,
      elementId
    );

    if (!observer) return;

    const observer$ = observer.subscribe(callback);

    callback('on-mount');

    return () => {
      observer$.unsubscribe();
    };
  }, [callback, controller.ElementObserver, elementId, elementType]);
}

type Element<T extends ElementKind> = Extract<MyElement, { type: T }>;

export function useElements<T extends ElementKind>(
  elementType: T,
  predicate: (e: Element<T>) => boolean
) {
  const [elements, setElements] = useState<Array<Element<T>>>([]);

  const controller = useEditorController();

  const callback = useCallback(() => {
    const el: Array<Element<T>> = [];
    for (const editor of controller.SubEditors) {
      const elementsInColumns = editor.children
        .filter(
          (c): c is Element<typeof ELEMENT_COLUMNS> =>
            c.type === ELEMENT_COLUMNS
        )
        .flatMap((c) => c.children)
        .filter((c): c is Element<typeof c.type> => c.type === elementType)
        .filter(predicate) as Array<Element<T>>;

      el.push(...elementsInColumns);

      el.push(
        ...(editor.children
          .filter((c): c is Element<typeof c.type> => c.type === elementType)
          .filter(predicate) as Array<Element<T>>)
      );
    }

    setElements(el);
  }, [controller.SubEditors, elementType, predicate]);

  useElementObserver(callback, elementType);

  return elements;
}
