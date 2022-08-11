import { FC, ReactNode } from 'react';
import type { SerializedType } from '@decipad/computer';
import { PlateComponentAttributes } from '@decipad/editor-types';
import {
  ConnectDragPreview,
  ConnectDragSource,
  ConnectDropTarget,
} from 'react-dnd';
import { getTypeIcon } from '../../utils';
import { DropLine } from '../DropLine/DropLine';
import { Select } from '../Select/Select';

export interface DataViewColumnHeaderProps<TAggregation extends string> {
  name: string;
  type: SerializedType;
  attributes?: PlateComponentAttributes;
  children?: ReactNode;
  selectedAggregation?: TAggregation;
  availableAggregations: Array<TAggregation>;
  onAggregationChange: (aggregation: TAggregation | undefined) => void;
  connectDragSource?: ConnectDragSource;
  connectDragPreview?: ConnectDragPreview;
  connectDropTarget?: ConnectDropTarget;
  overDirection?: 'left' | 'right';
}

export function DataViewColumnHeader<TAggregation extends string>({
  name,
  type,
  attributes,
  children,
  availableAggregations,
  selectedAggregation,
  onAggregationChange,
  connectDragSource,
  connectDropTarget,
  overDirection,
}: DataViewColumnHeaderProps<TAggregation>): ReturnType<FC> {
  const Icon = getTypeIcon(type);

  return (
    <th {...attributes}>
      {overDirection === 'left' && (
        <div contentEditable={false}>
          <DropLine variant="inline" />
        </div>
      )}
      <div ref={connectDropTarget} contentEditable={false}>
        <div ref={connectDragSource}>
          {name}

          <div>
            <Select
              options={availableAggregations}
              value={selectedAggregation}
              onChange={onAggregationChange}
            ></Select>
          </div>
          <span>
            <Icon />
          </span>
          <div>{children}</div>
        </div>
      </div>
      {overDirection === 'right' && (
        <div contentEditable={false}>
          <DropLine variant="inline" />
        </div>
      )}
    </th>
  );
}
