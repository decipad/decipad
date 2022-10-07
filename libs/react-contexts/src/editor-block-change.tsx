import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { BehaviorSubject, distinctUntilChanged, filter, map } from 'rxjs';
import { BlockElement, useTEditorRef } from '@decipad/editor-types';
import { findNode } from '@udecode/plate';
import { createEditor, Editor, Path } from 'slate';
import { cloneDeep } from 'lodash';
import { dequal } from 'dequal';
import { getDefined } from '@decipad/utils';
import { block } from 'libs/language/src/utils';

export const BlockChangeContext = createContext<
  BehaviorSubject<undefined | BlockElement>
>(new BehaviorSubject<undefined | BlockElement>(undefined));
export const BlockChangeContextProvider: FC<{
  children?: ReactNode;
  changeSubject: BehaviorSubject<undefined | BlockElement>;
}> = ({ children, changeSubject }) => {
  return (
    <BlockChangeContext.Provider value={changeSubject}>
      {children}
    </BlockChangeContext.Provider>
  );
};

const wasPathAffected = (elPath: Path, opPath: Path): boolean => {
  const affectedBefore =
    opPath.length <= elPath.length && Path.isBefore(elPath, opPath);
  const affectedSelf = Path.equals(elPath, opPath.slice(0, elPath.length));
  return affectedBefore || affectedSelf;
};

export function useBlockSelector<T>(
  blockId: string,
  selector: (el: BlockElement) => T | undefined
) {
  const editor = useTEditorRef();

  const selectorRef = useRef(selector);

  useEffect(() => {
    selectorRef.current = selector;
  }, [selector]);

  const subject = useContext(BlockChangeContext);

  const [result, setResult] = useState(() => {
    const entry = findNode<BlockElement>(editor, { match: { id: block } });
    if (entry) {
      return selector(entry[0]);
    }
    return undefined;
  });

  useEffect(() => {
    const sub = subject
      .pipe(
        filter((el) => el != null),
        map((el) => selectorRef.current(getDefined(el))),
        distinctUntilChanged(dequal)
      )
      .subscribe(setResult);
    return sub.unsubscribe;
  }, [subject]);

  useEffect(() => {
    const { onChange } = editor;
    const replica = createEditor();
    replica.children = cloneDeep(editor.children);

    editor.onChange = () => {
      onChange();

      let affected = false;
      Editor.withoutNormalizing(replica, () => {
        for (const op of editor.operations) {
          const entry = findNode(editor, { match: { id: blockId } });
          if (!entry) {
            return;
          }
          const [, path] = entry;
          switch (op.type) {
            case 'insert_node':
            case 'insert_text':
            case 'remove_node':
            case 'remove_text':
            case 'split_node':
            case 'set_node':
            case 'merge_node': {
              if (!affected && wasPathAffected(path, op.path)) {
                affected = true;
              }
              break;
            }
            case 'move_node': {
              if (
                !affected &&
                (wasPathAffected(path, op.path) ||
                  wasPathAffected(path, op.newPath))
              ) {
                affected = true;
              }
              break;
            }
          }
          replica.apply(op);
        }
      });

      if (affected) {
        const entry = findNode<BlockElement>(editor, {
          match: { id: blockId },
        });
        if (entry) {
          subject.next(entry[0]);
        }
      }
    };

    return () => {
      if (onChange) {
        editor.onChange = onChange;
      }
    };
  });

  return result;
}
