import { useComputer } from '@decipad/editor-hooks';
import { ConnectionTable } from '@decipad/editor-integrations';
import { all } from '@decipad/generator-utils';
import { importFromUnknownJson } from '@decipad/import';
import { useResolved } from '@decipad/react-utils';
import { Result } from '@decipad/remote-computer';
import { CodeResult } from '@decipad/ui';
import { Card } from 'libs/ui/src/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'libs/ui/src/ui/tabs';
import { ChartLine } from 'lucide-react';
import { useMemo } from 'react';
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Text,
} from 'recharts';

type KPIProps = {
  result: string | undefined;
  title: string;
};

export const KPI = ({ result, title }: KPIProps) => {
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

  type ChartDataType = {
    data: { [key: string]: number; date: number }[];
    columnNames: {
      value: string;
      value2: string;
    };
  };

  const chartData = useMemo(async () => {
    if (!importedTable || !isValidKpi) return null;

    const table = importedTable as Result.Result<'table'>;
    const dateColumn = table.value[dateColumnIndexes[0]];
    const numberColumn = table.value[numberColumnIndexes[0]];
    const numberColumn2 = table.value[numberColumnIndexes[1]];

    // Get column names
    const numberColumnName = table.type.columnNames[numberColumnIndexes[0]];
    const numberColumnName2 = table.type.columnNames[numberColumnIndexes[1]];

    // Get all rows
    const dates = await all(dateColumn(0));
    const values = await all(numberColumn(0));
    const values2 = numberColumn2 ? await all(numberColumn2(0)) : [];

    const processedData = await Promise.all(
      dates.map(async (date, i) => {
        const value = values[i];
        const value2 = values2[i];
        // if (!date || !value || !value2) return null;

        // Check if the value has getData method (indicating it's a Decipad value)
        const dateValue =
          typeof date === 'object' && 'getData' in date
            ? Number(await date.getData())
            : Number(date);

        const numberValue =
          typeof value === 'object' && 'getData' in value
            ? Number(await value.getData())
            : Number(value);

        const numberValue2 =
          typeof value2 === 'object' && 'getData' in value2
            ? Number(await value2.getData())
            : Number(value2);

        return {
          date: dateValue,
          [numberColumnName]: numberValue,
          [numberColumnName2]: numberValue2,
        };
      })
    );

    return {
      data: processedData.filter((item) => item !== null),
      columnNames: {
        value: numberColumnName,
        value2: numberColumnName2,
      },
    } as ChartDataType;
  }, [importedTable, isValidKpi, dateColumnIndexes, numberColumnIndexes]);

  const resolvedChartData = useResolved(chartData);

  if (
    !result ||
    importedTable == null ||
    dateAndNumber == null ||
    !resolvedChartData
  ) {
    return null;
  }

  const [date, number, { type }] = dateAndNumber;

  if (type === 'metric') {
    return (
      <Card className="py-4 px-6 flex flex-col gap-0 shrink-0 w-fit">
        <h1 className="text-3xl font-semibold">
          <CodeResult {...number} />
        </h1>
        <div className="text-sm text-gray-500">
          <CodeResult {...date} />
        </div>
      </Card>
    );
  }

  return (
    <Tabs defaultValue="chart" className="w-full gap-2">
      <div className="flex gap-2 w-full justify-between items-end">
        {title && (
          <h2 className="text-xs bg-muted px-2 w-fit rounded-md flex items-center gap-1 h-6">
            <ChartLine className="w-4 h-4 text-muted-foreground" />
            <span>{title}</span>
          </h2>
        )}
        <TabsList size="sm" className="ml-auto self-center">
          <TabsTrigger value="chart" size="sm">
            Chart
          </TabsTrigger>
          <TabsTrigger value="table" size="sm">
            Table
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="chart">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={resolvedChartData?.data || []}
            margin={{ top: 5, right: 5, bottom: 5, left: -16 }}
          >
            <CartesianGrid strokeDasharray="1 2" stroke="#ddd" />
            <XAxis
              dataKey="date"
              type="number"
              domain={['dataMin', 'dataMax']}
              scale="time"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={{ stroke: '#ddd' }}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString(undefined, {
                  month: 'short',
                  year: '2-digit',
                  day: 'numeric',
                })
              }
            />
            <YAxis
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={{ stroke: '#ddd' }}
            />
            <Tooltip
              labelFormatter={(value) =>
                new Date(value).toLocaleDateString(undefined, {
                  month: 'long',
                  year: 'numeric',
                  day: 'numeric',
                })
              }
              formatter={(value: number, name: string) => [
                `${name}: ${value?.toFixed(2) ?? ''}`,
              ]}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey={resolvedChartData?.columnNames.value}
              name={resolvedChartData?.columnNames.value}
              stroke="#9dec2f"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey={resolvedChartData?.columnNames?.value2}
              name={resolvedChartData?.columnNames.value2}
              stroke="#bbb"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </TabsContent>
      <TabsContent value="table">
        <ConnectionTable
          type="static"
          tableResult={importedTable as Result.Result<'table'>}
          hiddenColumns={[]}
        />
      </TabsContent>
    </Tabs>
  );
};
