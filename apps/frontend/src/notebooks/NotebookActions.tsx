import { Button } from 'libs/ui/src/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSubTrigger,
  DropdownMenuSub,
  DropdownMenuTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from 'libs/ui/src/ui/dropdown-menu';
import {
  Duplicate,
  Ellipsis,
  Export,
  Move,
  GitBranch,
} from 'libs/ui/src/icons';
import { WorkspaceSwitcherWorkspaceFragment } from 'libs/graphql-client/src/generated';
import { useNotebookMetaActions } from '../hooks';
import { NotebookMetaActionsReturn } from 'libs/interfaces/src/NotebookMetaActions';
import { analytics } from '@decipad/client-events';
import { useToast } from '@decipad/toast';
import { useMemo } from 'react';

type Item = {
  type: 'item';
  label: React.ReactNode;
  onClick: () => void;
};

type MenuSub = {
  type: 'sub';
  label: React.ReactNode;
  items: Array<Item>;
};

interface NotebookActionsProps {
  readonly workspaces: Array<WorkspaceSwitcherWorkspaceFragment>;
  readonly notebookId: string;
  readonly workspaceId: string;
}

export const NotebookActions = ({
  workspaces,
  notebookId,
  workspaceId,
}: NotebookActionsProps) => {
  const actions = useNotebookMetaActions();
  const toast = useToast();

  // Memoize options to prevent unnecessary re-renders
  const options = useMemo(() => {
    const menuOptions: Array<Item | MenuSub> = [];

    // Duplicate in workspace
    if (workspaces.length > 1) {
      menuOptions.push({
        type: 'sub',
        label: (
          <LabelWithIcon label="Duplicate in" icon={<Duplicate width={20} />} />
        ),
        items: workspaces.map((workspace) => ({
          type: 'item',
          label: workspace.name,
          onClick: () => duplicateNotebook(workspace.id, notebookId, actions),
        })),
      });
    } else {
      menuOptions.push({
        type: 'item',
        label: (
          <LabelWithIcon label="Duplicate" icon={<Duplicate width={20} />} />
        ),
        onClick: () => duplicateNotebook(workspaceId, notebookId, actions),
      });
    }

    // Move to workspace
    if (workspaces.length > 1) {
      menuOptions.push({
        type: 'sub',
        label: (
          <LabelWithIcon label="Move to workspace" icon={<Move width={20} />} />
        ),
        items: workspaces.map((workspace) => ({
          type: 'item',
          label: workspace.name,
          onClick: () => moveNotebook(workspace.id, notebookId, actions),
        })),
      });
    }

    // Export options
    menuOptions.push({
      type: 'sub',
      label: <LabelWithIcon label="Export" icon={<Export width={20} />} />,
      items: [
        {
          type: 'item',
          label: <>PDF</>,
          onClick: () => exportNotebookPDF(notebookId, workspaceId, toast),
        },
        {
          type: 'item',
          label: <>JSON</>,
          onClick: () => exportNotebookJSON(notebookId, actions),
        },
      ],
    });

    // Version history
    menuOptions.push({
      type: 'item',
      label: (
        <LabelWithIcon
          label="Version History"
          icon={<GitBranch width={22} className="text-slate-700" />}
        />
      ),
      onClick: () => exportNotebookHistory(notebookId, actions),
    });

    return menuOptions;
  }, [workspaces, workspaceId, notebookId, actions, toast]);

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button size="iconSm" variant="ghost">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {options.map((option) => {
            if (option.type === 'sub') {
              return (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    {option.label}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      {option.items.map((item) => (
                        <DropdownMenuItem onClick={item.onClick}>
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              );
            } else {
              return (
                <DropdownMenuItem onClick={option.onClick}>
                  {option.label}
                </DropdownMenuItem>
              );
            }
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

const LabelWithIcon = ({
  label,
  icon,
}: {
  label: string;
  icon: React.ReactNode;
}) => {
  return (
    <div className="flex items-center gap-2 pr-4 text-slate-700!">
      {icon}
      {label}
    </div>
  );
};

// functions ------------------------------------------------------------

const duplicateNotebook = (
  workspaceId: string,
  notebookId: string,
  actions: NotebookMetaActionsReturn
) => {
  actions.onDuplicateNotebook(notebookId, workspaceId, false);
};

const moveNotebook = (
  workspaceId: string,
  notebookId: string,
  actions: NotebookMetaActionsReturn
) => {
  actions.onMoveToWorkspace(notebookId, workspaceId);
};

const exportNotebookPDF = (
  notebookId: string,
  workspaceId: string,
  toast: ReturnType<typeof useToast>
) => {
  try {
    downloadPDF(`${workspaceId}-${notebookId}`, toast);
    analytics.track({
      type: 'action',
      action: 'Notebook Downloaded',
      props: {
        analytics_source: 'frontend',
        format: 'pdf',
      },
    });
  } catch (error) {
    toast((error as Error).message, 'warning');
  }
};

const downloadPDF = (_: string, toast: ReturnType<typeof useToast>) => {
  window.print();
  toast('Use `Save as pdf` from your printing window', 'info');
};

const exportNotebookJSON = (
  notebookId: string,
  actions: NotebookMetaActionsReturn
) => {
  actions.onDownloadNotebook(notebookId);
  analytics.track({
    type: 'action',
    action: 'Notebook Downloaded',
    props: {
      analytics_source: 'frontend',
      format: 'json',
    },
  });
};

const exportNotebookHistory = (
  notebookId: string,
  actions: NotebookMetaActionsReturn
) => {
  actions.onDownloadNotebookHistory(notebookId);
  analytics.track({
    type: 'action',
    action: 'Exported Notebook History',
    props: {
      analytics_source: 'frontend',
    },
  });
};
