import { ReactNode, useMemo, type FC } from 'react';
import { NodeProxyForKey, ProxyFactoryKey } from './sidebarNodeProxies';
import { validateSliders } from './validateSliders';
import {
  InputFieldHorizontal,
  InputFieldHorizontalGroup,
  cssVar,
  p14Medium,
} from '@decipad/ui';
import { ProxyStringField } from './ProxyStringField';
import { ProxyColorDropdownField } from './ProxyColorDropdownField';
import { css } from '@emotion/react';
import { ProxyDateField } from './ProxyDateField';
import { ProxyDropdownField } from './ProxyDropdownField';
import { withDefault } from './utils';
import { ResultFormatting } from '@decipad/editor-types';
import { capitalize } from 'lodash';

const normalizeNumber = (value: string, allowNegative: boolean) => {
  let normalizedValue = value;

  // Remove all characters except digits and '.'
  normalizedValue = normalizedValue.replaceAll(/[^0-9.]/g, '');

  // Reinsert '-' at start of number
  if (allowNegative && value.startsWith('-')) {
    normalizedValue = `-${normalizedValue}`;
  }

  return normalizedValue;
};

const normalizeRationalNumber = (value: string) => normalizeNumber(value, true);
const normalizeNonNegativeNumber = (value: string) =>
  normalizeNumber(value, false);

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
});

interface ProxyFormWrapperProps {
  label: string;
  count: number;
  children: ReactNode;
}

const ProxyFormWrapper = ({
  label,
  count,
  children,
}: ProxyFormWrapperProps) => {
  return (
    <div css={wrapperStyles}>
      <div css={[p14Medium, { color: cssVar('textSubdued') }]}>
        {label} {count > 1 && `(${count} selected)`}
      </div>

      {children}
    </div>
  );
};

interface ProxyFormProps<K extends ProxyFactoryKey> {
  proxy: NodeProxyForKey<K>;
}

const SliderVariableForm: FC<ProxyFormProps<'sliderVariable'>> = ({
  proxy: { properties, actions, nodes },
}) => {
  const validationErrors = useMemo(
    () =>
      validateSliders(
        nodes.map((variableSlider) => {
          const slider = variableSlider.children[2];
          return {
            min: Number(slider.min),
            max: Number(slider.max),
            step: Number(slider.step),
          };
        })
      ),
    [nodes]
  );

  return (
    <ProxyFormWrapper label="Slider widget" count={nodes.length}>
      <ProxyStringField
        label="Variable name"
        property={properties.name}
        onChange={actions.setName}
        disabled={nodes.length > 1}
      />

      <InputFieldHorizontalGroup>
        <ProxyStringField
          as={InputFieldHorizontal}
          label="Minimum value"
          property={properties.min}
          onChange={actions.setMin}
          normalizeValue={normalizeRationalNumber}
          error={validationErrors.min}
        />

        <ProxyStringField
          as={InputFieldHorizontal}
          label="Maximum value"
          property={properties.max}
          onChange={actions.setMax}
          normalizeValue={normalizeRationalNumber}
          error={validationErrors.max}
        />

        <ProxyStringField
          as={InputFieldHorizontal}
          label="Step size"
          property={properties.step}
          onChange={actions.setStep}
          normalizeValue={normalizeNonNegativeNumber}
          error={validationErrors.step}
        />
      </InputFieldHorizontalGroup>

      <ProxyColorDropdownField
        label="Variable color"
        property={properties.color}
        onChange={actions.setColor}
      />
    </ProxyFormWrapper>
  );
};

const ExpressionVariableForm: FC<ProxyFormProps<'expressionVariable'>> = ({
  proxy: { properties, actions, nodes },
}) => (
  <ProxyFormWrapper label="Input widget" count={nodes.length}>
    <ProxyStringField
      label="Variable name"
      property={properties.name}
      onChange={actions.setName}
      disabled={nodes.length > 1}
    />

    <ProxyStringField
      label="Value"
      property={properties.value}
      onChange={actions.setValue}
    />

    <ProxyColorDropdownField
      label="Variable color"
      property={properties.color}
      onChange={actions.setColor}
    />
  </ProxyFormWrapper>
);

const DateVariableForm: FC<ProxyFormProps<'dateVariable'>> = ({
  proxy: { properties, actions, nodes },
}) => (
  <ProxyFormWrapper label="Date widget" count={nodes.length}>
    <ProxyStringField
      label="Variable name"
      property={properties.name}
      onChange={actions.setName}
      disabled={nodes.length > 1}
    />

    <ProxyDateField
      label="Value"
      property={properties.value}
      onChange={actions.setValue}
    />

    <ProxyColorDropdownField
      label="Variable color"
      property={properties.color}
      onChange={actions.setColor}
    />
  </ProxyFormWrapper>
);

const DropdownVariableForm: FC<ProxyFormProps<'dropdownVariable'>> = ({
  proxy: { properties, actions, nodes },
}) => (
  <ProxyFormWrapper label="Dropdown widget" count={nodes.length}>
    <ProxyStringField
      label="Variable name"
      property={properties.name}
      onChange={actions.setName}
      disabled={nodes.length > 1}
    />

    <ProxyColorDropdownField
      label="Variable color"
      property={properties.color}
      onChange={actions.setColor}
    />
  </ProxyFormWrapper>
);

const ToggleVariableForm: FC<ProxyFormProps<'toggleVariable'>> = ({
  proxy: { properties, actions, nodes },
}) => (
  <ProxyFormWrapper label="Toggle widget" count={nodes.length}>
    <ProxyStringField
      label="Variable name"
      property={properties.name}
      onChange={actions.setName}
      disabled={nodes.length > 1}
    />

    <ProxyColorDropdownField
      label="Variable color"
      property={properties.color}
      onChange={actions.setColor}
    />
  </ProxyFormWrapper>
);

const GenericVariableForm: FC<ProxyFormProps<'genericVariable'>> = ({
  proxy: { properties, actions, nodes },
}) => (
  <ProxyFormWrapper label="Widget" count={nodes.length}>
    <ProxyStringField
      label="Variable name"
      property={properties.name}
      onChange={actions.setName}
      disabled={nodes.length > 1}
    />

    <ProxyColorDropdownField
      label="Variable color"
      property={properties.color}
      onChange={actions.setColor}
    />
  </ProxyFormWrapper>
);

const ResultForm: FC<ProxyFormProps<'result'>> = ({
  proxy: { properties, actions, nodes },
}) => (
  <ProxyFormWrapper label="Result widget" count={nodes.length}>
    <ProxyDropdownField<ResultFormatting>
      label="Number format"
      property={withDefault(properties.formatting, 'automatic')}
      onChange={actions.setFormatting}
      options={['automatic', 'precise', 'financial', 'scientific']}
      labelForValue={capitalize}
    />
  </ProxyFormWrapper>
);

export const proxyFormsByKey: {
  [key in ProxyFactoryKey]: FC<ProxyFormProps<key>>;
} = {
  sliderVariable: SliderVariableForm,
  expressionVariable: ExpressionVariableForm,
  dateVariable: DateVariableForm,
  dropdownVariable: DropdownVariableForm,
  toggleVariable: ToggleVariableForm,
  result: ResultForm,
  genericVariable: GenericVariableForm,
};
