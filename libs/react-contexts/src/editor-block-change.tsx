import {
  createContext,
  FC,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createEditor, Editor, Operation, Path } from 'slate';
import { BehaviorSubject } from 'rxjs';
import { findNode, findNodePath } from '@udecode/plate';
import { cloneDeep } from 'lodash';
import { MyElement, MyEditor } from '@decipad/editor-types';
import { fnQueue } from '@decipad/fnqueue';
import { requestAnimationFramePromise } from './utils/requestAnimationFramePromise';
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
    const affected = new Set<Subscription>();
    const addAffected = (op: Operation) => {
      for (const [, subscription] of subscriptions) {
        if (isPathAffected(subscription.path, op)) {
          affected.add(subscription);
        }
      }
    };

    const notifyAffected = () => {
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
      affected.clear();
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

    const processOps = (ops: Operation[]) => () => {
      Editor.withoutNormalizing(replica as Editor, () => {
        for (const op of ops) {
          addAffected(op);
          (replica as Editor).apply(op);
          updatePaths();
        }
      });
      notifyAffected();
    };

    replica.children = cloneDeep(editor.children);

    const lock = fnQueue();

    const { onChange } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      onChange();
      const process = processOps([...editor.operations]);
      lock.push(() => requestAnimationFramePromise(process));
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
