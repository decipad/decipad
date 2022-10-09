import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BehaviorSubject,
  distinctUntilChanged,
  map,
  merge,
  Observable,
  concatMap,
  from,
} from 'rxjs';
import { MyElement, MyEditor, useTEditorRef } from '@decipad/editor-types';
import { findNode, findNodePath, TNodeEntry } from '@udecode/plate';
import { BaseEditor, createEditor, Editor, Operation, Path } from 'slate';
import { cloneDeep } from 'lodash';
import { dequal } from 'dequal';
import { getDefined, identity } from '@decipad/utils';
import { isPathAffected } from './utils/isPathAffected';

type BlockId = string;

type Unsubscribe = () => void;

type BlockBehaviorSubject<T extends MyElement = MyElement> = BehaviorSubject<
  BlockChangeEvent<T>
>;
type SubscriptionResult<T extends MyElement> =
  | {
      unsubscribe: Unsubscribe;
      subject: BlockBehaviorSubject<T>;
    }
  | undefined;

type Subscribe<T extends MyElement> = (element: T) => SubscriptionResult<T>;

type BlockChangeEvent<T extends MyElement> = [T, Path];

interface ValidBlockChangeContextValue {
  subscribe: Subscribe<MyElement>;
}

type BlockChangeContextValue = ValidBlockChangeContextValue | undefined;

export const BlockChangeContext =
  createContext<BlockChangeContextValue>(undefined);

interface Subscription {
  blockId: BlockId;
  path: Path;
  subject: BlockBehaviorSubject;
  subscriberCount: number;
}

export const BlockChangeContextProvider: FC<{
  editor: MyEditor;
  children?: ReactNode;
}> = ({ editor, children }) => {
  const [editorId, setEditorId] = useState(() => editor.id);
  const [subscriptions] = useState(new Map<BlockId, Subscription>());
  const [replica, setReplica] = useState<MyEditor>(
    () => createEditor() as MyEditor
  );

  useEffect(() => {
    if (editorId !== editor.id) {
      setEditorId(editor.id);
      subscriptions.clear();
      setReplica(createEditor() as MyEditor);
    }
  }, [editor.id, editorId, subscriptions]);

  useEffect(() => {
    const notifyAffected = (op: Operation) => {
      const affected = new Set<Subscription>();
      for (const [, subscription] of subscriptions) {
        if (isPathAffected(subscription.path, op)) {
          affected.add(subscription);
        }
      }

      for (const sub of affected) {
        // fresh element
        const el = findNode<MyElement>(editor, {
          match: {
            id: sub.blockId,
          },
        });
        if (el) {
          sub.subject.next(el);
        }
      }
    };

    const updatePaths = () => {
      for (const [, subscription] of subscriptions) {
        const entry = findNode(replica, {
          match: { id: subscription.blockId },
        });
        if (entry) {
          [, subscription.path] = entry;
        }
      }
    };

    replica.children = cloneDeep(editor.children);

    const { onChange } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      onChange();

      Editor.withoutNormalizing(replica as BaseEditor, () => {
        for (const op of editor.operations) {
          notifyAffected(op);
          replica.apply(op);
          updatePaths();
        }
      });
    };

    return () => {
      if (onChange) {
        // eslint-disable-next-line no-param-reassign
        editor.onChange = onChange;
      }
    };
  });

  const value: BlockChangeContextValue = useMemo(
    () => ({
      subscribe: (
        element: MyElement
      ): SubscriptionResult<MyElement> | undefined => {
        const unsubscribe = () => {
          const sub = subscriptions.get(element.id);
          if (sub) {
            sub.subscriberCount -= 1;
            if (sub.subscriberCount <= 0) {
              subscriptions.delete(element.id);
            }
          }
        };
        const existingSubscription = subscriptions.get(element.id);
        if (existingSubscription) {
          existingSubscription.subscriberCount += 1;
          return {
            subject: existingSubscription.subject,
            unsubscribe,
          };
        }
        const path = findNodePath(editor, element);
        if (path) {
          const subject = new BehaviorSubject<[MyElement, Path]>([
            element,
            path,
          ]);
          subscriptions.set(element.id, {
            blockId: element.id,
            path,
            subject,
            subscriberCount: 1,
          });
          return {
            subject,
            unsubscribe,
          };
        }
        return undefined;
      },
    }),
    [editor, subscriptions]
  );

  return (
    <BlockChangeContext.Provider value={value}>
      {children}
    </BlockChangeContext.Provider>
  );
};

interface UseBlockSelectorOptions<T> {
  callback?: (newValue: T) => unknown;
  injectObservable?: Observable<undefined>;
  selectsPromise?: boolean;
}

export function useBlockSelector<B extends MyElement, T>(
  element: B | BlockId | undefined,
  selector: (el: B, path: Path) => T,
  options: UseBlockSelectorOptions<T> = {}
): T | undefined {
  const { callback, injectObservable, selectsPromise = false } = options;
  const selectorRef = useRef(selector);

  const subject = getDefined(
    useContext(BlockChangeContext),
    'need to use this component inside a block change provider'
  );

  const editor = useTEditorRef();
  const getElement = useCallback((): TNodeEntry<B> | undefined => {
    if (typeof element === 'string') {
      return findNode<B>(editor, { match: { id: element } });
    }
    const path = element && findNodePath(editor, element);
    if (path) {
      return [element, path];
    }
    return undefined;
  }, [editor, element]);

  const [result, setResult] = useState<T | undefined>(() => {
    const el = getElement();
    return el && selectorRef.current(...el);
  });

  useEffect(() => {
    const el = getElement();
    if (!el) {
      return;
    }
    const sub1 = subject.subscribe(el[0]);

    if (!sub1) {
      return;
    }

    let obs = sub1.subject.pipe(
      map((elem) => selectorRef.current(...(elem as BlockChangeEvent<B>))),
      selectsPromise
        ? concatMap((v) => from(v as unknown as Promise<T>))
        : map(identity),
      distinctUntilChanged(dequal)
    );
    if (injectObservable) {
      obs = merge(obs, injectObservable);
    }

    const sub2 = obs.subscribe((newResult) => {
      setResult(newResult);
      if (callback) {
        callback(newResult);
      }
    });
    return () => {
      sub1.unsubscribe();
      sub2.unsubscribe();
    };
  }, [callback, getElement, injectObservable, selectsPromise, subject]);

  return result;
}
