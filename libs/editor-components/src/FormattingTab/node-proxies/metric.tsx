import { MyEditor, ELEMENT_METRIC, MetricElement } from '@decipad/editor-types';
import {
  createMultipleNodeProxyFactory,
  ifVaries,
  mapProperty,
} from '../proxy';
import { setNodeProperty } from './utils';
import { ProxyFactoryConfig, ProxyFormProps } from './types';
import { FC } from 'react';
import { FormWrapper } from '../FormWrapper';
import {
  ProxyColorDropdownField,
  ColorSwatchOrAuto,
  ProxyDropdownField,
  ProxyStringField,
} from '../proxy-fields';
import { ProxyVariableDropdownField } from '../proxy-fields/ProxyVariableDropdownField';
import { useComputer } from '@decipad/editor-hooks';
import { Computer } from '@decipad/computer-interfaces';
import { SerializedType } from '@decipad/language-interfaces';
import { css } from '@emotion/react';
import {
  availableAggregations,
  getAggregationShortName,
} from '@decipad/language-aggregations';

export const metricConfig = {
  key: 'metric' as const,
  match: { type: ELEMENT_METRIC },
  factory: createMultipleNodeProxyFactory({
    mapProperties: (node: MetricElement) => ({
      caption: node.caption,
      blockId: node.blockId,
      aggregation: node.aggregation,
      color: (node.color ?? 'auto') as ColorSwatchOrAuto,
    }),
    actions: {
      setCaption: (node: MetricElement, editor: MyEditor, caption: string) =>
        setNodeProperty(editor, node, 'caption', caption),
      setBlockId: (node: MetricElement, editor: MyEditor, blockId: string) =>
        setNodeProperty(editor, node, 'blockId', blockId),
      setAggregation: (
        node: MetricElement,
        editor: MyEditor,
        aggregation: string
      ) => setNodeProperty(editor, node, 'aggregation', aggregation),
      setColor: (
        node: MetricElement,
        editor: MyEditor,
        color: ColorSwatchOrAuto
      ) =>
        setNodeProperty(
          editor,
          node,
          'color',
          color === 'auto' ? undefined : color
        ),
    },
  }),
} satisfies ProxyFactoryConfig<any, any>;

const allowedKinds: SerializedType['kind'][] = [
  'number',
  'string',
  'boolean',
  'trend',
];

const allowedColumnKinds = allowedKinds.filter(
  (kind) => availableAggregations(kind).length > 0
);

const filterMetricType = (serializedType: SerializedType) => {
  if (allowedKinds.includes(serializedType.kind)) return true;
  if (
    serializedType.kind === 'column' &&
    allowedColumnKinds.includes(serializedType.cellType.kind)
  )
    return true;
  return false;
};

const useResultType = (
  computer: Computer,
  blockId: string
): SerializedType | null => {
  const result = computer.getBlockIdResult$.use(blockId);
  if (result?.type !== 'computer-result') return null;
  return result.result.type;
};

// Visible only to screen-readers but still takes up space
const invisibleText = css({
  opacity: 0,
  userSelect: 'none',
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
});

export const MetricForm: FC<ProxyFormProps<typeof metricConfig>> = ({
  editor,
  proxy: { properties, actions },
}) => {
  const computer = useComputer();

  const valueType = useResultType(computer, ifVaries(properties.blockId, ''));
  const columnType =
    valueType?.kind === 'column' || valueType?.kind === 'materialized-column'
      ? valueType.cellType
      : null;

  const aggregationOptions = columnType
    ? availableAggregations(columnType)
    : [];
  const hasAggregationOptions = aggregationOptions.length > 0;

  const aggregationIdProperty = hasAggregationOptions
    ? mapProperty(properties.aggregation, (aggregationId) => {
        // Make sure the selected option is available
        if (aggregationOptions.find(({ id }) => id === aggregationId)) {
          return aggregationId!;
        }

        // Default to first option
        return aggregationOptions[0].id;
      })
    : null;

  return (
    <FormWrapper>
      <ProxyStringField
        editor={editor}
        label="Label"
        property={properties.caption}
        onChange={actions.setCaption}
      />

      <ProxyColorDropdownField
        editor={editor}
        label="Metric color"
        property={properties.color}
        onChange={actions.setColor}
      />

      <div
        css={{
          display: 'flex',
          gap: 4,
        }}
      >
        <div css={{ flexGrow: 1 }}>
          <ProxyVariableDropdownField
            editor={editor}
            filterType={filterMetricType}
            label="Value"
            placeholder="Choose value..."
            property={properties.blockId}
            onChange={actions.setBlockId}
          />
        </div>

        {columnType && hasAggregationOptions && (
          <div css={{ width: 95 }}>
            <ProxyDropdownField
              editor={editor}
              label={<span css={invisibleText}>Aggregation</span>}
              property={aggregationIdProperty!}
              onChange={actions.setAggregation}
              options={aggregationOptions.map(({ id }) => id)}
              labelForValue={(id) => getAggregationShortName(id) ?? ''}
            />
          </div>
        )}
      </div>
    </FormWrapper>
  );
};
