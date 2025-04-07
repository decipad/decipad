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
  Trash2,
  Sparkle,
  Sparkles,
} from 'lucide-react';
import { ComponentPropsWithoutRef, useEffect, useState } from 'react';

export const ToolCallConfirmation = ({
  className,
  ...props
}: ComponentPropsWithoutRef<'button'>) => {
  const [tool, setTool] = useState<string>(''); // TODO add type safety

  const [deleteContextItem, setContextItem] = useNotebookWithIdState(
    (s) => [s.deleteContextItem, s.setContextItem] as const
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
      case 'appendCalculation':
        return <Calculator className="size-3" />;
      case 'appendChart':
        return <BarChart3 className="size-3" />;
      case 'editSelectedText':
        return <Edit className="size-3" />;
      case 'getData':
        return <Database className="size-3" />;
      case 'getSchema':
        return <Table className="size-3" />;
      default:
        return <Wrench className="size-3" />;
    }
  };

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
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Notebook</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setTool('appendText')}>
          <FileText className="mr-2 h-4 w-4" />
          Append text
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTool('appendCalculation')}>
          <Calculator className="mr-2 h-4 w-4" />
          Append a calculation
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTool('appendChart')}>
          <BarChart3 className="mr-2 h-4 w-4" />
          Append a chart
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTool('editSelectedText')}>
          <Edit className="mr-2 h-4 w-4" />
          Edit the selected text
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Data</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setTool('getData')}>
          <Database className="mr-2 h-4 w-4" />
          Get data from a table
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTool('getSchema')}>
          <Table className="mr-2 h-4 w-4" />
          Get tables schema
        </DropdownMenuItem>
        <DropdownMenuLabel>Auto</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setTool('')}>
          <Sparkles className="mr-2 h-4 w-4" />
          Automatic tool selection
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
