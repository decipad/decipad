import { useNotebookWithIdState } from '@decipad/notebook-state';
import { cn } from '@decipad/ui';
import { Table } from 'libs/ui/src/icons';
import { Button } from 'libs/ui/src/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'libs/ui/src/ui/dropdown-menu';
import {
  Wrench,
  FileText,
  Calculator,
  BarChart3,
  Edit,
  Database,
  Sparkles,
  Save,
  LineChart,
} from 'lucide-react';
import { ComponentPropsWithoutRef, useEffect, useState } from 'react';

export const ToolCallConfirmation = ({
  className,
  ...props
}: ComponentPropsWithoutRef<'button'>) => {
  const [tool, setTool] = useState<string>(''); // TODO add type safety

  const [aiContext, deleteContextItem, setContextItem] = useNotebookWithIdState(
    (s) => [s.aiContext, s.deleteContextItem, s.setContextItem] as const
  );

  useEffect(() => {
    if (tool) setContextItem('tool', tool);
    else deleteContextItem('tool');

    return () => deleteContextItem('tool');
  }, [deleteContextItem, setContextItem, tool]);

  const getIcon = () => {
    switch (tool) {
      case 'appendText':
        return <FileText className="size-3" />;
      case 'appendMetric':
        return <LineChart className="size-3" />;
      case 'appendCalculation':
        return <Calculator className="size-3" />;
      case 'appendChart':
        return <BarChart3 className="size-3" />;
      case 'editSelectedText':
        return <Edit className="size-3" />;
      case 'getData':
        return <Database className="size-3" />;
      case 'saveData':
        return <Save className="size-3" />;
      case 'getTableSchema':
        return <Table className="size-3" />;
      case 'auto':
        return <Sparkles className="size-3" />;
      default:
        return <Wrench className="size-3" />;
    }
  };

  const dataModeTools = (
    <>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Data</DropdownMenuLabel>
      <DropdownMenuItem onClick={() => setTool('getData')}>
        <Database className="mr-2 h-4 w-4" />
        Get data from a table
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setTool('saveData')}>
        <Save className="mr-2 h-4 w-4" />
        Save data
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setTool('getTableSchema')}>
        <Table className="mr-2 h-4 w-4" />
        Get tables schema
      </DropdownMenuItem>
    </>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(className)} {...props}>
        <Button
          className="relative z-10 rounded-full"
          variant="ghost"
          size="iconSm"
        >
          {getIcon()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="mx-4">
        <DropdownMenuLabel>AI Tools Available</DropdownMenuLabel>
        {aiContext.has('notebook-context') && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Notebook</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setTool('appendText')}>
              <FileText className="mr-2 h-4 w-4" />
              Add text narrative
            </DropdownMenuItem>
            {/* <DropdownMenuItem onClick={() => setTool('appendCalculation')}>
              <Calculator className="mr-2 h-4 w-4" />
              Add a calculation
            </DropdownMenuItem> */}
            <DropdownMenuItem onClick={() => setTool('appendChart')}>
              <BarChart3 className="mr-2 h-4 w-4" />
              Add a chart
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTool('appendMetric')}>
              <LineChart className="mr-2 h-4 w-4" />
              Add a metric
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTool('editSelectedText')}>
              <Edit className="mr-2 h-4 w-4" />
              Edit the selected text
            </DropdownMenuItem>

            {dataModeTools}
          </>
        )}

        {aiContext.has('data-mode') && dataModeTools}

        <DropdownMenuLabel>Auto</DropdownMenuLabel>

        <DropdownMenuItem onClick={() => setTool('auto')}>
          <Sparkles className="mr-2 h-4 w-4" />
          Automatic tool selection
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
