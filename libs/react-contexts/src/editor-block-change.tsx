import {
  createContext,
  FC,
  ReactNode,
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
import { BlockElement, MyEditor } from '@decipad/editor-types';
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
  console.log('wasPathAffected', elPath, opPath);
  return (
    Path.isAncestor(elPath, opPath) ||
    (opPath.length <= elPath.length && Path.isBefore(opPath, elPath)) ||
    Path.equals(elPath, opPath.slice(0, elPath.length))
  );
};

interface Subscription {
  blockId: BlockId;
  path: Path;
  subject: BlockBehaviorSubject;
}

export const BlockChangeContextProvider: FC<{
  editor: MyEditor;
  children?: ReactNode;
}> = ({ editor, children }) => {
  console.log('00000');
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

      console.log('affected', affected, subscriptions);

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
      console.log('editor changed');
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
        }
      });
      updatePaths();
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
        const path = findNodePath(editor, element);
        const subject = new BehaviorSubject<BlockElement>(element);
        if (path) {
          subscriptions.set(element.id, {
            blockId: element.id,
            path,
            subject,
          });
        }
        const unsubscribe = () => {
          subscriptions.delete(element.id);
        };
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
  element: B | undefined,
  selector: (el: B) => T,
  options: UseBlockSelectorOptions<T> = {}
): T | undefined {
  const { callback, injectObservable, selectsPromise = false } = options;
  const selectorRef = useRef(selector);

  useEffect(() => {
    selectorRef.current = selector;
  }, [selector]);

  const subject = getDefined(
    useContext(BlockChangeContext),
    'need to use this component inside a block change provider'
  );

  const [result, setResult] = useState<T | undefined>(
    () => element && selector(element)
  );

  useEffect(() => {
    if (!element) {
      return;
    }
    const sub1 = subject.subscribe(element);

    let obs = sub1.subject.pipe(
      map((el) => selectorRef.current(el as B)),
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
  }, [callback, element, injectObservable, selectsPromise, subject]);

  return result;
}
