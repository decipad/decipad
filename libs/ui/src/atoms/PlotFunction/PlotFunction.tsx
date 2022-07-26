import Fraction from '@decipad/fraction';
import { FC } from 'react';

interface PlotFunctionProps {
  height?: number;
  width?: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  fn: (n: Fraction) => Fraction;
  minX: Fraction;
  maxX: Fraction;
}

export const PlotFunction: FC<PlotFunctionProps> = ({
  fn,
  minX,
  maxX,
  height = 100,
  width = 200,
  marginLeft = 0,
  marginRight = 0,
  marginTop = 0,
  marginBottom = 0,
}) => {
  for (var point = 0; point <= this.graphs[graph].samples; point++) {
    var x = x_min + ((x_max - x_min) / this.graphs[graph].samples) * point;
    const F = new Function('x', 'return ' + func);
    var y = F(x);
    var insert = { graph: graph, x: x, y: y };
    this.raw_points.push(insert);
  }
  return (
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <g>
        <marker
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
        >
          <path d="M0,0 L8,4 L0,8 L2,4" fill="gray" />
        </marker>
        <line
          x1={marginLeft}
          y1={height / 2}
          x2={width - marginRight}
          y2={height / 2}
          stroke="gray"
          strokeWidth="2"
          markerEnd='url("#markerArrow")'
        />
        <line
          y1={marginBottom}
          x1={width / 2}
          y2={height - marginTop}
          x2={width / 2}
          stroke="gray"
          strokeWidth="2"
          markerEnd='url("#markerArrow")'
        />
      </g>
    </svg>
  );
};
