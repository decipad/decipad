import { ReactNode, useMemo, type FC } from 'react';
import { NodeProxyForKey, ProxyFactoryKey } from './sidebarNodeProxies';
import { validateSliders } from './validateSliders';
import { InputFieldHorizontal, InputFieldHorizontalGroup } from '@decipad/ui';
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

const ProxyFormWrapper = ({ children }: { children: ReactNode }) => {
  return <div css={wrapperStyles}>{children}</div>;
};

interface ProxyFormProps<K extends ProxyFactoryKey> {
  proxy: NodeProxyForKey<K>;
}

// Common template for all variables
const VariableForm: FC<
  ProxyFormProps<'genericVariable'> & { children?: ReactNode }
> = ({ proxy: { properties, actions, nodes }, children }) => (
  <ProxyFormWrapper>
    <ProxyStringField
      label="Variable name"
      property={properties.name}
      onChange={actions.setName}
      disabled={nodes.length > 1}
    />

    <ProxyDropdownField
      label="Visualization"
      property={properties.variant}
      onChange={actions.setVariant}
      options={['expression', 'toggle', 'date', 'slider', 'dropdown']}
      labelForValue={(variant) =>
        ({
          expression: 'Input widget',
          toggle: 'Toggle widget',
          date: 'Date widget',
          slider: 'Slider widget',
          dropdown: 'Dropdown widget',
        }[variant])
      }
    />

    {children}

    <ProxyColorDropdownField
      label="Variable color"
      property={properties.color}
      onChange={actions.setColor}
    />
  </ProxyFormWrapper>
);

const SliderVariableForm: FC<ProxyFormProps<'sliderVariable'>> = ({
  proxy,
}) => {
  const { properties, actions, nodes } = proxy;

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
    <VariableForm proxy={proxy}>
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
    </VariableForm>
  );
};

const ExpressionVariableForm: FC<ProxyFormProps<'expressionVariable'>> = ({
  proxy,
}) => (
  <VariableForm proxy={proxy}>
    <ProxyStringField
      label="Value"
      property={proxy.properties.value}
      onChange={proxy.actions.setValue}
    />
  </VariableForm>
);

const DateVariableForm: FC<ProxyFormProps<'dateVariable'>> = ({ proxy }) => (
  <VariableForm proxy={proxy}>
    <ProxyDateField
      label="Value"
      property={proxy.properties.value}
      onChange={proxy.actions.setValue}
    />
  </VariableForm>
);

const DropdownVariableForm: FC<ProxyFormProps<'dropdownVariable'>> = ({
  proxy,
}) => <VariableForm proxy={proxy} />;

const ToggleVariableForm: FC<ProxyFormProps<'toggleVariable'>> = ({
  proxy,
}) => <VariableForm proxy={proxy} />;

// Used when multiple kinds of variable are selected
const GenericVariableForm: FC<ProxyFormProps<'genericVariable'>> = ({
  proxy,
}) => <VariableForm proxy={proxy} />;

const ResultForm: FC<ProxyFormProps<'result'>> = ({
  proxy: { properties, actions },
}) => (
  <ProxyFormWrapper>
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
