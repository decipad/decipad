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
import { BlockElement, MyEditor, useTEditorRef } from '@decipad/editor-types';
import { findNode, findNodePath } from '@udecode/plate';
import { BaseEditor, createEditor, Editor, Path } from 'slate';
import { cloneDeep } from 'lodash';
import { dequal } from 'dequal';
import { getDefined, identity } from '@decipad/utils';

type BlockId = string;

type Unsubscribe = () => void;

type BlockBehaviorSubject<T extends BlockElement = BlockElement> =
  BehaviorSubject<BlockChangeEvent<T>>;
interface SubscriptionResult<T extends BlockElement> {
  unsubscribe: Unsubscribe;
  subject: BlockBehaviorSubject<T>;
}

type Subscribe<T extends BlockElement> = (element: T) => SubscriptionResult<T>;

type BlockChangeEvent<T extends BlockElement> = T;

interface ValidBlockChangeContextValue {
  subscribe: Subscribe<BlockElement>;
}

type BlockChangeContextValue = ValidBlockChangeContextValue | undefined;

export const BlockChangeContext =
  createContext<BlockChangeContextValue>(undefined);

const wasPathAffected = (elPath: Path, opPath: Path): boolean => {
  return (
    Path.equals(opPath, elPath) ||
    Path.isAncestor(opPath, elPath) ||
    Path.isAncestor(elPath, opPath) ||
    (opPath.length <= elPath.length && Path.isBefore(opPath, elPath))
  );
};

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
    const notifyAffected = (paths: Path[]) => {
      const affected = new Set<Subscription>();
      for (const path of paths) {
        for (const [, subscription] of subscriptions) {
          if (wasPathAffected(subscription.path, path)) {
            affected.add(subscription);
          }
        }
      }

      for (const sub of affected) {
        // fresh element
        const el = findNode<BlockElement>(editor, {
          match: {
            id: sub.blockId,
          },
        });
        if (el) {
          sub.subject.next(el[0]);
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
          switch (op.type) {
            case 'insert_node':
            case 'insert_text':
            case 'remove_node':
            case 'remove_text':
            case 'split_node':
            case 'set_node':
            case 'merge_node': {
              notifyAffected([op.path]);
              break;
            }
            case 'move_node': {
              notifyAffected([op.path, op.newPath]);
            }
          }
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
      subscribe: (element: BlockElement) => {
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
        const subject = new BehaviorSubject<BlockElement>(element);
        if (path) {
          subscriptions.set(element.id, {
            blockId: element.id,
            path,
            subject,
            subscriberCount: 1,
          });
        }
        return {
          subject,
          unsubscribe,
        };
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

export function useBlockSelector<B extends BlockElement, T>(
  element: B | BlockId | undefined,
  selector: (el: B) => T,
  options: UseBlockSelectorOptions<T> = {}
): T | undefined {
  const { callback, injectObservable, selectsPromise = false } = options;
  const selectorRef = useRef(selector);

  const subject = getDefined(
    useContext(BlockChangeContext),
    'need to use this component inside a block change provider'
  );

  const editor = useTEditorRef();
  const getElement = useCallback((): B | undefined => {
    if (typeof element === 'string') {
      const found = findNode<B>(editor, { match: { id: element } });
      return found?.[0];
    }
    return element;
  }, [editor, element]);

  const [result, setResult] = useState<T | undefined>(() => {
    const el = getElement();
    return el && selectorRef.current(el);
  });

  useEffect(() => {
    const el = getElement();
    if (!el) {
      return;
    }
    const sub1 = subject.subscribe(el);

    let obs = sub1.subject.pipe(
      map((elem) => selectorRef.current(elem as B)),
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
