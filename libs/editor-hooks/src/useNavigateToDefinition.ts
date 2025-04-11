// importuseEditorController,  { useNotebookWithIdState } from '@decipad/notebook-state';
import { notebooks, useRouteParams } from '@decipad/routing';
import { useNavigate } from 'react-router-dom';
import { useTabs } from './useTabs';
import { useEditorController } from '@decipad/notebook-state';

type useNavigateToDefinitionType = (
  defBlockId: string | null | undefined
) => (() => void) | undefined;

export const useNavigateToDefinition: useNavigateToDefinitionType = (
  defBlockId
) => {
  const notebookNav = notebooks({}).notebook;
  const routeParams = useRouteParams(notebookNav);
  const navigate = useNavigate();
  const tabs = useTabs(false);

  try {
    const controller = useEditorController();

    if (!defBlockId) return;
    if (controller == null) return;

    const entry = controller.getEntryFromId(defBlockId);
    const tabIndex = (entry?.[1]?.[0] ?? 2) - 2;
    const tabId = tabs[tabIndex]?.id;

    if (!tabId) return;

    const url = `${
      notebookNav({ ...routeParams, tab: tabId }).$
    }#${defBlockId}`;

    return () => {
      navigate(url);
      const anchor = document.getElementById(defBlockId);
      if (anchor) {
        anchor.scrollIntoView({ behavior: 'smooth' });
      }
    };
  } catch (error) {
    console.error(error);
    return undefined;
  }
};
