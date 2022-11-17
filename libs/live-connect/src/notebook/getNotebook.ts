import { fetch } from '@decipad/fetch';

interface Notebook {
  isPublic?: boolean;
}

interface NotebookProps {
  exists: boolean;
  isPublic: boolean;
}

export const getNotebook = async (
  notebookId: string
): Promise<NotebookProps> => {
  const notebook = (await (
    await fetch(`/api/pads/${encodeURIComponent(notebookId)}`)
  ).json()) as Notebook;
  if (!notebook) {
    return { exists: false, isPublic: false };
  }
  return { exists: true, isPublic: !!notebook.isPublic };
};
