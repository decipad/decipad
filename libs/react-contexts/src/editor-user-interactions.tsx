import { ImportElementSource } from '@decipad/editor-types';
import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';
import { Observable, Subject } from 'rxjs';
import { filter } from 'rxjs/operators';

export interface PastedLinkUserInteraction {
  type: 'pasted-link';
  url: string;
  source: ImportElementSource | undefined;
}
export type UserInteraction = PastedLinkUserInteraction;
export type UserInteractionType = UserInteraction['type'];

export const EditorUserInteractionsContext = createContext<
  Subject<UserInteraction>
>(new Subject<UserInteraction>());
export const EditorUserInteractionsProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => (
  <EditorUserInteractionsContext.Provider
    value={new Subject<UserInteraction>()}
  >
    {children}
  </EditorUserInteractionsContext.Provider>
);

export const useEditorUserInteractionsContext = (): Subject<UserInteraction> =>
  useContext(EditorUserInteractionsContext);

export const useEditorUserInteractions = (
  _filterTypes: UserInteractionType | Array<UserInteractionType>
): Observable<UserInteraction> => {
  const obs = useContext(EditorUserInteractionsContext);
  const filterTypes = useMemo(
    () => (Array.isArray(_filterTypes) ? _filterTypes : [_filterTypes]),
    [_filterTypes]
  );

  const filterTypesFn = useCallback(
    (i: UserInteraction) => filterTypes.includes(i.type),
    [filterTypes]
  );
  return obs.pipe(filter(filterTypesFn));
};
