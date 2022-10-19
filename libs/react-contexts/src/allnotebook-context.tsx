import { createContext, useContext } from 'react';

interface AllNotebookType {
  title: string;
  children: Array<object>;
}

export const AllNotebookContext = createContext<Array<AllNotebookType>>([]);
export const useAllNotebook = () => useContext(AllNotebookContext);
