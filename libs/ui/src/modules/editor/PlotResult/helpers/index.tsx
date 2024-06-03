import {
  offBlack,
  offWhite,
  transparency,
  weakOpacity,
} from 'libs/ui/src/primitives';
import { ReactElement, ReactNode } from 'react';
import { Props as LabelProps } from 'recharts/types/component/Label';
import { PieSectorDataItem } from 'recharts/types/polar/Pie';
import { CustomTooltip, PieLegend } from '../Components';
import {
  pieLabePercentageStyles,
  pieLabelNameStyles,
  pieLabelWrapperStyles,
  plotBorder,
  plotTextColor,
} from '../Components/styles';
import {
  CustomToolTripProps,
  DataEntry,
  DataWithGrowth,
  GrowthData,
  PieLegendProps,
} from '../Components/types';
import { BarLabelProps } from '../Charts/types';

export const domainPadded = ([dataMin, dataMax]: [number, number]): [
  number,
  number
] => {
  const padding = (+dataMax - +dataMin) * 0.05;
  return [Math.floor(+dataMin - padding), Math.ceil(+dataMax + padding)];
};

export const formatNumbersForCharts = (value: number) => {
  if (typeof value === 'number' && Math.abs(value) > 10000) {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short',
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
};

export const defaultChartMargins = {
  top: 1,
  right: 1,
  bottom: 1,
  left: 1,
};

export const tooltipLineColor = (isDarkTheme: boolean) =>
  transparency(isDarkTheme ? offWhite : offBlack, weakOpacity).rgba;

export const chartHeight = 365;

export const prettyPercentage = ({
  value,
  total,
}: {
  value: number;
  total: number;
}): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / total);
};

export const renderPieLegend = (opts: PieLegendProps): ReactNode => {
  return <PieLegend {...opts} />;
};

const RADIAN = Math.PI / 180;
export const renderPieLabel =
  (total: number) =>
  ({
    value,
    name,
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
  }: PieSectorDataItem) => {
    if (
      !value ||
      innerRadius === undefined ||
      outerRadius === undefined ||
      cx === undefined ||
      cy === undefined ||
      midAngle === undefined
    ) {
      return;
    }

    const position = 0.65; // 0 in the center, 1 in the line, >1 outside the circle
    const radius = innerRadius + (outerRadius - innerRadius) * position;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const percentage = prettyPercentage({ value, total });

    const foreignObjectWidth = 50;
    const foreignObjectHeight = 30;
    const foreignObjectX = x - foreignObjectWidth / 2;
    const foreignObjectY = y - foreignObjectHeight / 2;

    return (
      <>
        <foreignObject
          x={foreignObjectX}
          y={foreignObjectY}
          width={foreignObjectWidth}
          height={foreignObjectHeight}
        >
          <div css={pieLabelWrapperStyles}>
            <div css={pieLabelNameStyles}>{name}</div>
            <div css={pieLabePercentageStyles}>{percentage}</div>
          </div>
        </foreignObject>
      </>
    );
  };

export const renderPieTooltipWithData =
  ({ total, yColumnName }: { total: number; yColumnName: string }) =>
  (opts: Partial<CustomToolTripProps>) => {
    return (
      <CustomTooltip type={'Pie'} {...opts} label={yColumnName} total={total} />
    );
  };

export const renderLineTooltipWithData =
  ({
    tableWithGrowth,
    xColumnName,
    yColumnNames,
  }: {
    xColumnName?: string;
    yColumnNames: string[];
    tableWithGrowth: DataWithGrowth;
  }) =>
  (opts: Partial<CustomToolTripProps>) => {
    let growthData: GrowthData = {};
    if (xColumnName) {
      const companyName = opts.label;
      const companyData = tableWithGrowth.find(
        (data: DataEntry) => data[xColumnName] === companyName
      );

      growthData = yColumnNames.reduce((acc: GrowthData, key) => {
        acc[key] = companyData?.growth?.[key];
        return acc;
      }, {});
    }

    return <CustomTooltip type={'Line'} {...opts} growth={growthData} />;
  };

export const renderLineLabel = ({ width, height }: LabelProps) => {
  return (props: LabelProps): ReactElement<SVGElement> => {
    const { x, y, value, index } = props;
    if (
      !value ||
      x === undefined ||
      y === undefined ||
      index === undefined ||
      typeof x !== 'number' ||
      typeof y !== 'number'
    ) {
      return <></>;
    }
    const prettyValue =
      typeof value === 'number' ? formatNumbersForCharts(value) : value;
    const fontSize = 12;
    const padding = 5;
    const borderRadius = 6;
    const shouldShow = index % 2 === 0;

    if (!shouldShow) {
      return <></>;
    }

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let textWidth = 100;
    if (context) {
      context.font = `${fontSize}px Arial`;
      textWidth = context.measureText(prettyValue).width;
    }

    const rectWidth = textWidth + padding * 2;
    const rectHeight = fontSize + padding;

    // Boundary checks
    let adjustedX = x;
    let adjustedY = y;

    if (x - rectWidth < 0 || y - rectHeight < 0) {
      return <></>; // dont render close to axis
    }

    if (
      width &&
      height &&
      typeof width === 'number' &&
      typeof height === 'number'
    ) {
      if (x + rectWidth / 2 > width) {
        adjustedX = width - padding - rectWidth / 2;
      }

      if (y + rectHeight / 2 + padding / 2 > height) {
        adjustedY = height - rectHeight / 2 - padding;
      }
    }

    const rectX1 = adjustedX - rectWidth / 2;
    const rectY1 = -5 + adjustedY - rectHeight / 2 - padding / 2;

    return (
      <g>
        <rect
          x={rectX1}
          y={rectY1}
          width={rectWidth}
          height={rectHeight}
          fill={plotBorder}
          fillOpacity={0.5}
          rx={borderRadius}
          ry={borderRadius}
        />
        <text
          x={adjustedX}
          y={adjustedY}
          dy={-4}
          fill={plotTextColor}
          fontSize={fontSize}
          textAnchor="middle"
        >
          {prettyValue}
        </text>
      </g>
    );
  };
};

export const renderShapeLabel =
  ({ orientation, barVariant, maxAbsoluteValue }: BarLabelProps) =>
  // eslint-disable-next-line complexity
  (props: LabelProps): ReactElement<SVGElement> => {
    const { x, y, value, index, height, width } = props;

    if (
      !value ||
      x === undefined ||
      y === undefined ||
      height === undefined ||
      width === undefined ||
      index === undefined ||
      typeof x !== 'number' ||
      typeof y !== 'number' ||
      typeof height !== 'number' ||
      typeof width !== 'number'
    ) {
      return <></>;
    }

    const getPrettyValue = (val: number | string) => {
      return typeof val === 'number'
        ? barVariant === 'stacked100'
          ? toPercent(val)
          : formatNumbersForCharts(val)
        : val;
    };

    const prettyValue = getPrettyValue(value);
    const prettyMaxValue = getPrettyValue(maxAbsoluteValue);

    const prettyRatio = (prettyMaxValue.length + 1) / prettyValue.length;

    const fontSize = 12;
    const padding = 8;
    const hPadding = padding;
    const vPadding = padding / 2;
    const borderRadius = 4;

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let textWidth = 100;
    if (context) {
      context.font = `${fontSize}px Arial`;
      textWidth = context.measureText(prettyValue).width;
    }

    const rectWidth = textWidth + hPadding;
    const rectHeight = fontSize + vPadding;

    const isGrouped = barVariant === 'grouped';
    const isVertical = orientation === 'vertical';

    // making some assumptions to add offset
    // const paddingRatio = Math.round(width / rectHeight);
    // const minimumBarPadding = 2 ** (paddingRatio - 1);

    const minimumBarPadding = 4;

    console.log(prettyRatio);

    // should rotate the label
    const rotate = rectWidth * prettyRatio > width;

    const canRender = rectHeight < width;

    // can the label fit inside the bar
    const fitInside = rectWidth + minimumBarPadding < height;

    if ((!isGrouped || isVertical) && rectHeight > height) return <></>;

    if (!canRender) return <></>;

    // 1 to render inside the bar, -1 to render outside
    const offsetInside = fitInside ? 1 : -1;

    // value to correctly offset label
    const yOffset =
      (rotate ? rectWidth / 2 : rectHeight / 2) + minimumBarPadding;

    // offset inside or outside the bar
    const adjustedY =
      y +
      yOffset *
        offsetInside *
        (typeof value === 'number' ? Math.sign(value) : 1);

    const barCenterX = x + width / 2;
    const barCenterY = y + height / 2;

    const rectX1 = barCenterX - rectWidth / 2;
    const rectY1 = (isVertical ? barCenterY : adjustedY) - rectHeight / 2;

    const textY = (isVertical ? barCenterY : adjustedY) + vPadding;

    const centerX = rectX1 + rectWidth / 2;
    const centerY = rectY1 + rectHeight / 2;

    return (
      <g>
        <rect
          x={rectX1}
          y={rectY1}
          transform={
            rotate ? `rotate(-90, ${centerX}, ${centerY}) ` : undefined
          }
          width={rectWidth}
          height={rectHeight}
          fill={plotBorder}
          fillOpacity={0.5}
          rx={borderRadius}
          ry={borderRadius}
        />
        <text
          transform={
            rotate ? `rotate(-90, ${centerX}, ${centerY}) ` : undefined
          }
          x={barCenterX}
          y={textY}
          fill={plotTextColor}
          fontSize={fontSize}
          textAnchor="middle"
        >
          {prettyValue}
        </text>
      </g>
    );
  };

export const calculateGrowth = ({
  table,
  yColumnNames,
}: {
  table: any[];
  yColumnNames: string[];
}) => {
  return table.map((current, index, array) => {
    if (index === 0) {
      const initialGrowth: Record<string, string | undefined> = {};
      yColumnNames.forEach((column) => {
        initialGrowth[column] = undefined;
      });
      return {
        ...current,
        growth: initialGrowth,
      };
    }

    const previous = array[index - 1];
    const growth: Record<string, number | undefined> = {};

    yColumnNames.forEach((column) => {
      growth[column] = previous[column]
        ? Math.round(
            ((current[column] - previous[column]) / previous[column]) * 100
          )
        : undefined;
    });

    return {
      ...current,
      growth,
    };
  });
};

export const toPercent = (decimal: number) => `${(decimal * 100).toFixed(0)}%`;
