import { getNotebookStore } from './notebookState';
import { useStoreWithEqualityFn } from 'zustand/traditional';
import { NotebookState } from './state';
import { useNotebookRoute } from '@decipad/routing';

type StateSelectorType<U> = Parameters<
  typeof useStoreWithEqualityFn<ReturnType<typeof getNotebookStore>, U>
>[1];

export const useNotebookState = <U = NotebookState>(
  notebookId: string,
  selector: StateSelectorType<U> = (state) => state as U
) => {
  const notebookStore = getNotebookStore(notebookId);
  const partialStore = useStoreWithEqualityFn(notebookStore, selector);

  return partialStore;
};

export const useNotebookWithIdState = <U = NotebookState>(
  selector: StateSelectorType<U> = (state) => state as U
) => {
  const { notebookId } = useNotebookRoute();

  return useNotebookState(notebookId, selector);
};
