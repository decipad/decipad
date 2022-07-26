import Fraction from '@decipad/fraction';
import path from 'path';
import { FC, useEffect, useState } from 'react';

interface PlotFunctionProps {
  height?: number;
  width?: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  fn: (n: Fraction) => Promise<Fraction>;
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
  const [points, setPoints] = useState<string>('');
  useEffect(() => {
    path = '';

        // draw line
            var x = new Array(), y = new Array();
            for(var point = 0; point < filtered_points.length; point++) {
                x.push(filtered_points[point].x);
                y.push(filtered_points[point].y);
            }
            px = this.getControlPoints(x);
            py = this.getControlPoints(y);
            for(var point = 0; point < filtered_points.length - 1; point++) {
                path += 'C '+px.p1[point]+' '+py.p1[point]+' '+px.p2[point]+' '+py.p2[point]+' '+filtered_points[point+1].x+' '+filtered_points[point+1].y+' ';
            }

        if(this.graphs[graph].line !== 'none' && filtered_points.length !== 0) {
            element = this.createElement('path', {'class': 'line', 'stroke': this.graphs[graph].color, 'stroke-width': 2, 'fill': 'none', 'd': 'M '+filtered_points[0].x+' '+filtered_points[0].y+' '+path});
            if(this.graphs[graph].line === 'dashed') {
                element.setAttribute('style', 'stroke-dasharray: '+this.dashed_style);
            }
            this.g.appendChild(element);
        }

        // draw fill
        if(this.graphs[graph].fill) {
            element = this.createElement('path', {'class': 'graph', 'fill': this.graphs[graph].color, 'opacity': '0.25', 'stroke': 'none', 'd': 'M '+filtered_points[0].x+' '+2*this.marginBottom+' L '+filtered_points[0].x+' '+filtered_points[0].y+' '+ path + ' L '+filtered_points[filtered_points.length - 1].x+' '+2*this.marginBottom+' Z' });
            this.g.insertBefore(element, this.g.querySelectorAll('.over')[0]);
        }
  });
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
        <path
      </g>
    </svg>
  );
};
