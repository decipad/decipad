import { Button } from 'libs/ui/src/ui/button';
import { Ellipsis } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'libs/ui/src/ui/dropdown-menu';
import { useNotebookWithIdState } from 'libs/notebook-state/src/hooks';
import { useNavigate } from 'react-router-dom';

const DataSetActions = ({
  integrationId,
  isInDataCreateMode = false,
}: {
  integrationId: string;
  isInDataCreateMode?: boolean;
}) => {
  const controller = useNotebookWithIdState((s) => s.controller);
  const navigate = useNavigate();

  const deleteDataset = () => {
    const entry = controller?.findNodeEntryById(integrationId);

    if (entry) {
      const [node, path] = entry;
      controller?.apply({
        type: 'remove_node',
        path,
        node,
      });

      if (isInDataCreateMode) {
        navigate('..');
      }
    }
  };

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button
            size="iconSm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <Ellipsis width={16} height={16} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              deleteDataset();
            }}
          >
            Delete dataset
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default DataSetActions;
