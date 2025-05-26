import {
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
} from '@codesandbox/sandpack-react';
import { getVariablesFromComputer } from 'libs/computer-utils/src/jsifyComputerVariables';
import { applyToTemplate } from 'libs/notebook-tabs/src/integrations/runners/utils';
import { memo, useEffect, useState } from 'react';
import { useComputer } from '@decipad/editor-hooks';
import { notebooks, useNotebookRoute, useRouteParams } from '@decipad/routing';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { Skeleton } from 'libs/ui/src/ui/skeleton';
import {
  availableColors,
  defaultOption,
} from 'libs/ai-shared/src/agents/chart-agent';

type ChartChartProps = {
  code: string;
  query: string;
  aspectRatio?: string;
};

export const ChatChartUnMemoized = ({
  code,
  query,
  aspectRatio = '4/3',
}: ChartChartProps) => {
  const computer = useComputer();
  const { notebookId } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;
  const queryParams = useRouteParams(notebooks({}).notebook);
  const { FilterStartDate, FilterInterval, FilterLastPeriod } = queryParams;

  const [data, setData] = useState<Record<string, Array<any>> | null>();

  useEffect(() => {
    if (!code) return;

    async function runQuery() {
      setData(null);
      const variables = getVariablesFromComputer(computer);
      const appliedQuery = applyToTemplate(query, variables);

      try {
        const result: Record<string, Array<any>> = await fetch(
          '/api/ai/tools',
          {
            method: 'POST',
            body: JSON.stringify({
              query: appliedQuery,
              workspaceId,
            }),
          }
        )
          .then((res) => res.json())
          .then((res) => {
            if (res.error) {
              throw new Error(res.error);
            }

            //
            if (res.statusCode) {
              throw new Error(res.message);
            }
            return res.result;
          });

        return result;
      } catch (error: any) {
        console.error('🚀 ~ error:', error);
        return `Error. Fix the query and call the tool again. Use valid BigQuery SQL syntax. Error is ${error?.message}`;
      }
    }
    runQuery().then((res) => {
      setData(res as Record<string, Array<any>>);
    });
  }, [
    code,
    computer,
    query,
    workspaceId,
    FilterStartDate,
    FilterInterval,
    FilterLastPeriod,
  ]);

  const app = `import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";
import defaultsDeep from "lodash.defaultsdeep";

export default function SimpleECharts() {
  const chartRef = useRef(null);

  useEffect(() => {
    ${availableColors}

    var data = ${JSON.stringify(data)};

    // Initialize the chart
    const chartInstance = echarts.init(chartRef.current, null, {
      renderer: 'svg' // Use SVG instead of default 'canvas'
    });

    ${code}

    // Default options
    const defaultOption = ${JSON.stringify(defaultOption)};

    if (data.length > 24) {
      defaultOption.dataZoom = [
        { type: 'slider', start: 0, end: 100 },
        { type: 'inside', start: 0, end: 100 }
      ];
    }

    // Set the chart option
    chartInstance.setOption(defaultsDeep(option, defaultOption));

    // Handle resize
    const handleResize = () => {
      chartInstance.resize();
    };
    window.addEventListener("resize", handleResize);

    // Cleanup on unmount
    return () => {
      chartInstance.dispose();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="flex w-screen h-screen">
      <div ref={chartRef} className="w-full h-full" />

    </div>
  );
}`;

  console.info('❤️ ~ app:', app);

  return code && typeof code === 'string' && data ? (
    <SandpackProvider
      template="react"
      className="border-none"
      options={{
        externalResources: ['https://cdn.tailwindcss.com'],
        classes: {
          'sp-wrapper': 'border-none',
          'sp-layout': '!border-0',
          'sp-tab-button': 'border-none',
        },
      }}
      customSetup={{
        dependencies: {
          echarts: 'latest',
          'lodash.defaultsdeep': 'latest',
        },
      }}
      files={{ '/App.js': app }}
    >
      <SandpackLayout>
        <SandpackPreview
          showNavigator={false}
          showRefreshButton={false}
          showOpenInCodeSandbox={false}
          style={{ aspectRatio, height: '100%' }}
        />
      </SandpackLayout>
    </SandpackProvider>
  ) : (
    <Skeleton
      className="w-full h-full aspect-video"
      style={{ aspectRatio }}
    ></Skeleton>
  );
  // <Sandpack
  //   files={{
  //     '/index.html': ,
  //   }}
  //   theme="light"
  //   template="static"
  //   options={
  //     {
  //       // externalResources: [
  //       //   'https://cdnjs.cloudflare.com/ajax/libs/echarts/5.6.0/echarts.min.js',
  //       // ],
  //     }
  //   }
  // >
  //   <SandpackPreview
  //     showNavigator={false}
  //     showRefreshButton={false}
  //     showOpenInCodeSandbox={false}
  //   />
  // </Sandpack>
};

export const ChatChart = memo(ChatChartUnMemoized);
