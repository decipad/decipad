import {
  offBlack,
  offWhite,
  transparency,
  weakOpacity,
} from 'libs/ui/src/primitives';
import { ReactElement, ReactNode } from 'react';
import { Props as LabelProps } from 'recharts/types/component/Label';
import { PieSectorDataItem } from 'recharts/types/polar/Pie';
import { BarLabelProps } from '../Charts/types';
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
  calculateTextWithProps,
} from '../Components/types';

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

export const renderScatterTooltip =
  ({
    labelColumnName,
    dotColor,
  }: {
    labelColumnName?: string;
    dotColor: string;
  }) =>
  (opts: Partial<CustomToolTripProps>) => {
    return (
      <CustomTooltip
        {...opts}
        type="Scatter"
        labelColumnName={labelColumnName}
        customColor={dotColor}
      />
    );
  };

export const renderScatterLabel = ({
  width,
  height,
  top = true,
}: LabelProps & { top?: boolean }) => {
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
    const prettyWithAxis = `${top ? '𝑥' : '𝑦'} ${prettyValue}`;

    const textWidth = calculateTextWidth({ text: prettyWithAxis, fontSize });

    const rectWidth = textWidth + padding * 2;
    const rectHeight = fontSize + padding;
    const sign = top ? 1 : -1;

    let adjustedX = x;
    let adjustedY =
      y +
      sign * (rectHeight / 2 + padding / 2) +
      (sign > 0 ? rectHeight - padding : 0);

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
    const rectY1 = adjustedY - rectHeight / 2 - padding / 2;

    const svgRect = (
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
          fill={plotTextColor}
          fontSize={fontSize}
          textAnchor="middle"
        >
          {prettyWithAxis}
        </text>
      </g>
    );
    return svgRect;
  };
};

export const renderFunnelLabel = ({
  barCategoryGap,
  nrBars,
  width,
  height,
  localMax,
  orientation,
}: LabelProps & {
  barCategoryGap: number;
  nrBars: number;
  localMax: number;
}) => {
  const posFor = ({ d, nr, i }: { [key: string]: number }) => (d / nr) * i;

  return (props: LabelProps): ReactElement<SVGElement> => {
    const { x, y, value, index } = props;

    // Debugging logs
    console.log('Rendering label with props:', props);
    console.log('Component parameters:', {
      barCategoryGap,
      nrBars,
      width,
      height,
      localMax,
    });

    if (
      !value ||
      x === undefined ||
      width === undefined ||
      height === undefined ||
      y === undefined ||
      index === undefined ||
      index === 0 ||
      typeof width !== 'number' ||
      typeof height !== 'number' ||
      typeof x !== 'number' ||
      typeof y !== 'number'
    ) {
      console.log('Exiting early due to invalid props or parameters.');
      return <></>;
    }

    const funnelXPositionForIndex = posFor({ d: width, nr: nrBars, i: index });
    const funnelYPositionForIndex = posFor({ d: height, nr: nrBars, i: index });
    console.log('Calculated funnelXPositionForIndex:', funnelXPositionForIndex);
    console.log('Calculated funnelYPositionForIndex:', funnelYPositionForIndex);

    const prettyValue =
      typeof value === 'number' ? toPercent(value / localMax) : value;
    console.log('Formatted value (prettyValue):', prettyValue);

    const fontSize = 12;
    const padding = 5;
    const axisSize = 20;
    const borderRadius = 6;

    const textWidth = calculateTextWidth({ text: prettyValue, fontSize });
    console.log('Calculated text width:', textWidth);

    const rectWidth = textWidth + padding * 2;
    const rectHeight = fontSize + padding;

    const isVertical = orientation === 'vertical';
    const isHorizontal = !isVertical;
    let adjustedX = x;
    let adjustedY = y;

    if (
      isHorizontal &&
      Math.abs(adjustedX - funnelXPositionForIndex) < barCategoryGap
    ) {
      console.log(
        'Exiting due to adjustedX being too close to funnelXPositionForIndex.'
      );
      return <></>;
    }

    adjustedX = funnelXPositionForIndex;
    console.log('Adjusted X position:', adjustedX);
    adjustedY = funnelYPositionForIndex;
    console.log('Adjusted X position:', adjustedX);

    const fitInsideX = rectWidth + padding + axisSize < height - y;
    const fitInsideY = rectHeight + padding + axisSize < width - x;
    console.log('Fit inside x condition:', fitInsideX);
    console.log('Fit inside y condition:', fitInsideY);

    if (isHorizontal) {
      const middleY = y + rectHeight / 2 + padding;
      adjustedY = fitInsideX ? middleY : y - rectHeight / 2 - padding / 2;
      console.log('Adjusted Y position:', adjustedY);
    }

    const rectX1 = adjustedX - rectWidth / 2;
    const rectY1 = adjustedY - rectHeight / 2;
    console.log('Rectangle position and size:', {
      rectX1,
      rectY1,
      rectWidth,
      rectHeight,
    });

    const svgRect = (
      <g>
        <circle cx={x} cy={y} r={50} fill={'red'} fillOpacity={1} />
        <circle cx={x} cy={y} r={2} fill={'yellow'} fillOpacity={1} />
        <circle
          cx={funnelXPositionForIndex}
          cy={funnelYPositionForIndex}
          r={20}
          fill={'blue'}
          fillOpacity={1}
        />
        <circle
          cx={adjustedX}
          cy={adjustedY}
          r={20}
          fill={'green'}
          fillOpacity={1}
        />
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
          dy={fontSize / 2 - padding / 2}
          fill={plotTextColor}
          fontSize={fontSize}
          textAnchor="middle"
        >
          {prettyValue}
        </text>
      </g>
    );

    console.log('Generated SVG element:', svgRect);

    return svgRect;
  };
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

    const textWidth = calculateTextWidth({ text: prettyValue, fontSize });

    const rectWidth = textWidth + padding * 2;
    const rectHeight = fontSize + padding;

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

    const svgRect = (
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
    return svgRect;
  };
};

const calculateTextWidth = ({
  text,
  fontSize,
}: calculateTextWithProps): number => {
  const averageCharWidth = 0.6 * fontSize;
  const width = text.length * averageCharWidth;
  return width;
};

// eslint-disable-next-line complexity
export const calculateLabelPosition = ({
  x,
  y,
  value,
  height,
  width,
  orientation,
  barVariant,
  referenceValue,
}: LabelProps & BarLabelProps) => {
  if (
    !value ||
    x === undefined ||
    y === undefined ||
    height === undefined ||
    width === undefined ||
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    typeof height !== 'number' ||
    typeof width !== 'number'
  ) {
    return null;
  }

  const getPrettyValue = (val: number | string) => {
    return typeof val === 'number'
      ? barVariant === 'stacked100'
        ? toPercent(val)
        : formatNumbersForCharts(val)
      : val;
  };

  const prettyValue = getPrettyValue(value);
  const prettyMaxValue = getPrettyValue(referenceValue);

  const fontSize = 12;
  const padding = 8;
  const minimumBarPadding = 4;
  const hPadding = padding;
  const vPadding = padding / 2;

  const textWidth = calculateTextWidth({ text: prettyValue, fontSize });
  const maxValueRotatedWidth =
    calculateTextWidth({ text: prettyMaxValue, fontSize }) + hPadding;

  const rectWidth = textWidth + hPadding;
  const rectHeight = fontSize + vPadding;

  const isGrouped = barVariant === 'grouped';
  const isVertical = orientation === 'vertical';
  const isHorizontal = !isVertical;
  const rotate = isHorizontal && maxValueRotatedWidth > width;
  const canRender = rotate ? rectHeight < width : rectWidth < width;

  const fitInside = rectWidth + minimumBarPadding < height;

  if ((!isGrouped || isVertical) && rectHeight > height) return null;

  if (!canRender) return null;

  const offsetInside = fitInside ? 1 : -1;

  const yOffset = (rotate ? rectWidth / 2 : rectHeight / 2) + minimumBarPadding;

  const adjustedY =
    y +
    yOffset * offsetInside * (typeof value === 'number' ? Math.sign(value) : 1);

  const barCenterX = x + width / 2;
  const barCenterY = y + height / 2;

  const rectX1 = isVertical
    ? width + x - rectWidth - minimumBarPadding
    : barCenterX - rectWidth / 2;
  const rectY1 = (isVertical ? barCenterY : adjustedY) - rectHeight / 2;

  const textY = (isVertical ? barCenterY : adjustedY) + vPadding;
  const textX = isVertical
    ? width + x - rectWidth / 2 - minimumBarPadding
    : barCenterX;

  const centerX = rectX1 + rectWidth / 2;
  const centerY = rectY1 + rectHeight / 2;

  const output = {
    rectX1,
    rectY1,
    rectWidth,
    rectHeight,
    textY,
    textX,
    centerX,
    centerY,
    rotate,
    fontSize,
    prettyValue,
  };

  return output;
};

export const renderShapeLabel =
  ({ orientation, barVariant, referenceValue }: BarLabelProps) =>
  // eslint-disable-next-line complexity
  (props: LabelProps): ReactElement<SVGElement> => {
    const labelPosition = calculateLabelPosition({
      ...props,
      orientation,
      barVariant,
      referenceValue,
    });

    if (!labelPosition) {
      return <></>;
    }

    const {
      rectX1,
      rectY1,
      rectWidth,
      rectHeight,
      textY,
      textX,
      centerX,
      centerY,
      rotate,
      fontSize,
      prettyValue,
    } = labelPosition;

    const borderRadius = 4;

    const svgRect = (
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
          x={textX}
          y={textY}
          fill={plotTextColor}
          fontSize={fontSize}
          textAnchor="middle"
        >
          {prettyValue}
        </text>
      </g>
    );

    return svgRect;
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
