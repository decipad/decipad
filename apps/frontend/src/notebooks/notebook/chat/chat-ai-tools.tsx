import { useNotebookWithIdState } from '@decipad/notebook-state';
import { cn } from '@decipad/ui';
import { Table } from 'libs/ui/src/icons';
import { Button } from 'libs/ui/src/ui/button';
import { Wrench, Database, Sparkles, Save, Atom } from 'lucide-react';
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

  // const getIcon = () => {
  //   switch (tool) {
  //     // case 'appendDataNarrative':
  //     //   return <FileText className="size-3" />;
  //     // case 'appendMetric':
  //     //   return <LineChart className="size-3" />;
  //     // case 'appendChart':
  //     //   return <BarChart3 className="size-3" />;
  //     // case 'editSelectedText':
  //     //   return <Edit className="size-3" />;
  //     // case 'getData':
  //     //   return <Database className="size-3" />;
  //     // case 'saveData':
  //     //   return <Save className="size-3" />;
  //     case 'runQuery':
  //       return <Table className="size-3" />;
  //     case 'getTableSchema':
  //       return <Table className="size-3" />;
  //     case 'auto':
  //       return <Sparkles className="size-3" />;
  //     default:
  //       return <Wrench className="size-3" />;
  //   }
  // };

  // const dataModeTools = (
  //   <>
  //     <DropdownMenuSeparator />
  //     <DropdownMenuLabel>Data</DropdownMenuLabel>
  //     <DropdownMenuItem onClick={() => setTool('getData')}>
  //       <Database className="mr-2 h-4 w-4" />
  //       Get data from a table
  //     </DropdownMenuItem>
  //     <DropdownMenuItem onClick={() => setTool('saveData')}>
  //       <Save className="mr-2 h-4 w-4" />
  //       Save data
  //     </DropdownMenuItem>
  //     <DropdownMenuItem onClick={() => setTool('getTableSchema')}>
  //       <Table className="mr-2 h-4 w-4" />
  //       Get tables schema
  //     </DropdownMenuItem>
  //   </>
  // );

  // --- REPLACEMENT: ROUND BUTTON FOR DEEP ANALYSIS ---
  return (
    <Button
      type="button"
      variant={tool === 'deepAnalysis' ? 'default' : 'ghost'}
      size="iconSm"
      aria-pressed={tool === 'deepAnalysis'}
      className={cn('rounded-full', tool === 'deepAnalysis' && 'bg-primary/40')}
      title="Toggle Deep Analysis"
      onClick={() => setTool(tool === 'deepAnalysis' ? '' : 'deepAnalysis')}
      {...props}
    >
      <Atom className="size-4" />
    </Button>
  );
};
