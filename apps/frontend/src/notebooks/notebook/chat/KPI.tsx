import { useComputer } from '@decipad/editor-hooks';
import { ConnectionTable } from '@decipad/editor-integrations';
import { all } from '@decipad/generator-utils';
import { importFromUnknownJson } from '@decipad/import';
import { useResolved } from '@decipad/react-utils';
import { Result } from '@decipad/remote-computer';
import { CodeResult } from '@decipad/ui';
import { Card } from 'libs/ui/src/ui/card';
import { useMemo } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'libs/ui/src/ui/accordion';
import { TableIcon } from 'lucide-react';

type KPIProps = {
  result: string | undefined;
};

export const KPI = ({ result }: KPIProps) => {
  const computer = useComputer();

  const importedTable = useResolved(
    useMemo(
      () => (result ? importFromUnknownJson(computer, result, {}) : null),
      [computer, result]
    )
  );

  const [dateColumnIndexes, numberColumnIndexes] = useMemo(() => {
    if (importedTable == null) {
      return [[], []];
    }

    const table = importedTable as Result.Result<'table'>;

    return [
      table.type.columnTypes
        .map((t, i) => [t, i] as const)
        .filter(([t]) => t.kind === 'date')
        .map(([, i]) => i),
      table.type.columnTypes
        .map((t, i) => [t, i] as const)
        .filter(([t]) => t.kind === 'number')
        .map(([, i]) => i),
    ];
  }, [importedTable]);

  const isValidKpi =
    importedTable != null &&
    dateColumnIndexes.length > 0 &&
    numberColumnIndexes.length > 0;

  const dateAndNumber = useResolved(
    useMemo(async () => {
      if (!isValidKpi) {
        return undefined;
      }

      const table = importedTable as Result.Result<'table'>;

      const dateColumn = table.value[dateColumnIndexes[0]];
      const numberColumn = table.value[numberColumnIndexes[0]];

      const date = await all(dateColumn(0, 1));
      const number = await all(numberColumn(0, 1));

      const hasSecondRow = (await all(dateColumn(1, 2))).length > 0;

      return [
        { type: table.type.columnTypes[dateColumnIndexes[0]], value: date[0] },
        {
          type: table.type.columnTypes[numberColumnIndexes[0]],
          value: number[0],
        },
        {
          type: hasSecondRow ? 'table' : 'metric',
        },
      ] as const;
    }, [isValidKpi, importedTable, dateColumnIndexes, numberColumnIndexes])
  );

  if (!result || importedTable == null || dateAndNumber == null) {
    return null;
  }

  const [date, number, { type }] = dateAndNumber;

  return type === 'metric' ? (
    <Card className="py-4 px-6 flex flex-col gap-0 shrink-0 w-fit">
      <h1 className="text-3xl font-semibold">
        <CodeResult {...number} />
      </h1>
      <div className="text-sm text-gray-500">
        <CodeResult {...date} />
      </div>
    </Card>
  ) : (
    <Accordion type="single" collapsible>
      <AccordionItem value="data">
        <AccordionTrigger className="relative z-10 flex items-center justify-start gap-2 text-xs py-2 px-3 rounded-md bg-gray-50 origin-top-left">
          <TableIcon className="h-4 w-4 text-current" />
          <span className="mr-auto">See data</span>
        </AccordionTrigger>
        <AccordionContent className="pt-2">
          <ConnectionTable
            type="static"
            tableResult={importedTable as Result.Result<'table'>}
            hiddenColumns={[]}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
