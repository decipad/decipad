import { useComputer } from '@decipad/editor-hooks';
import { ConnectionTable } from '@decipad/editor-integrations';
import { all } from '@decipad/generator-utils';
import { importFromUnknownJson } from '@decipad/import';
import { useResolved } from '@decipad/react-utils';
import { Result } from '@decipad/remote-computer';
import { CodeResult } from '@decipad/ui';
import { useMemo } from 'react';

type KPIProps = {
  result: string;
};

export const KPI = ({ result }: KPIProps) => {
  const computer = useComputer();

  const importedTable = useResolved(
    useMemo(
      () => importFromUnknownJson(computer, result, {}),
      // Change this line below to get more results.
      // () =>
      //   importFromUnknownJson(computer, { Col1: ['2025-05'], Col2: [5] }, {}),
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

      return [
        { type: table.type.columnTypes[dateColumnIndexes[0]], value: date[0] },
        {
          type: table.type.columnTypes[numberColumnIndexes[0]],
          value: number[0],
        },
      ] as const;
    }, [dateColumnIndexes, numberColumnIndexes])
  );

  if (importedTable == null || dateAndNumber == null) {
    return null;
  }

  const [date, number] = dateAndNumber;

  return (
    <>
      {isValidKpi && (
        <div>
          <CodeResult {...date} />
          <h1 className="text-2xl font-bold">
            <CodeResult {...number} />
          </h1>
        </div>
      )}
      <ConnectionTable
        type="static"
        tableResult={importedTable}
        hiddenColumns={[]}
      />
    </>
  );
};
