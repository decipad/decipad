import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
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
import { findNode } from '@udecode/plate';
import { BaseEditor, createEditor, Editor, Path } from 'slate';
import { cloneDeep } from 'lodash';
import { dequal } from 'dequal';
import { identity } from '@decipad/utils';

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

type SubscriptionChange<T extends BlockElement> =
  | {
      type: 'add';
      blockId: BlockId;
      subject: BlockBehaviorSubject<T>;
    }
  | {
      type: 'remove';
      blockId: BlockId;
    }
  | {
      type: 'noop';
    };

interface BlockChangeContextValue {
  subscribe: Subscribe<BlockElement>;
  subscriptions: Observable<SubscriptionChange<BlockElement>>;
}

const defaultValue = (): BlockChangeContextValue => {
  const subscriptions = new BehaviorSubject<SubscriptionChange<BlockElement>>({
    type: 'noop',
  });
  return {
    subscribe(element: BlockElement) {
      const subject = new BehaviorSubject<BlockChangeEvent<BlockElement>>(
        element
      );
      subscriptions.next({ type: 'add', blockId: element.id, subject });
      return {
        unsubscribe: () =>
          subscriptions.next({ type: 'remove', blockId: element.id }),
        subject,
      };
    },
    subscriptions,
  };
};

export const BlockChangeContext = createContext<BlockChangeContextValue>(
  defaultValue()
);

const wasPathAffected = (elPath: Path, opPath: Path): boolean => {
  const affectedBefore =
    opPath.length <= elPath.length && Path.isBefore(elPath, opPath);
  const affectedSelf = Path.equals(elPath, opPath.slice(0, elPath.length));
  return affectedBefore || affectedSelf;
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
  const [value] = useState(defaultValue);
  const [subscriptions] = useState(new Map<BlockId, Subscription>());
  const [replica] = useState<MyEditor>(() => createEditor() as MyEditor);
  replica.children = cloneDeep(editor.children);

  useEffect(() => {
    const sub = value.subscriptions.subscribe((op) => {
      switch (op.type) {
        case 'add':
          {
            const entry = findNode(editor, { match: { id: op.blockId } });
            if (entry) {
              subscriptions.set(op.blockId, {
                blockId: op.blockId,
                subject: op.subject,
                path: entry[1],
              });
            }
          }
          break;
        case 'remove':
          subscriptions.delete(op.blockId);
          break;
      }
    });
    return sub.unsubscribe;
  }, [editor, subscriptions, value.subscriptions]);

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
      for (const [blockId, subscription] of subscriptions) {
        const entry = findNode(replica, {
          match: { id: subscription.blockId },
        });
        if (entry) {
          [, subscription.path] = entry;
        } else {
          subscriptions.delete(blockId);
        }
      }
    };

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

  const subject = useContext(BlockChangeContext);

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
