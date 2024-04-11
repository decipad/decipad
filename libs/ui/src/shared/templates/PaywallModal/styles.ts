import styled from '@emotion/styled';
import {
  componentCssVars,
  cssVar,
  grey100,
  p10Medium,
  p12Regular,
  p13Medium,
  p13Regular,
  p14Medium,
  p14Regular,
  p16Medium,
  p18Medium,
} from 'libs/ui/src/primitives';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';

export const PaywallContainer = styled.div({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 16,
});

export const PaywallTitle = styled.h2(p16Medium, {
  color: cssVar('textHeavy'),
});

export const PaywallText = styled.p(p13Medium, {
  color: cssVar('textSubdued'),
});

type PlanContainerProps = {
  bigModal: boolean;
};

export const PlanContainer = styled.div<PlanContainerProps>((props) => [
  {
    width: '100%',
    display: 'flex',
    flexDirection: props.bigModal ? 'row' : 'column',
    gap: 8,
  },
]);

export const PlanItem = styled.div<PlanContainerProps>((props) => [
  {
    width: '100%',
    display: 'grid',
    gridTemplateRows: props.bigModal ? 'auto auto auto' : 'auto auto',
    gridTemplateColumns: props.bigModal ? 'auto' : 'auto auto',
    gap: props.bigModal ? 8 : 4,
    padding: 16,
    borderRadius: 12,
    backgroundColor: componentCssVars('PlansButtonDefaultColor'),
    border: `1px solid`,
    cursor: 'pointer',
    borderColor: componentCssVars('PlansButtonBorder'),

    '&[data-state="on"]': {
      borderColor: componentCssVars('RequiresPremiumBorder'),

      '& label': {
        borderColor: cssVar('textHeavy'),

        '&::before': {
          backgroundColor: cssVar('textHeavy'),
        },
      },
    },

    '&[data-disabled]': {
      cursor: 'not-allowed',

      '& label': {
        borderColor: cssVar('textDisabled'),

        '&::before': {
          backgroundColor: 'transparent',
        },
      },
    },
  },
]);

export const PlanTitle = styled.span<PlanContainerProps>((props) => [
  {
    textAlign: 'left',
    display: 'flex',
    alignItems: 'center',
    justifyContent: props.bigModal ? 'space-between' : 'flex-start',
    gap: 4,
    ...(props.bigModal ? p18Medium : p14Medium),
  },
]);

export const PlanRadio = styled.label({
  width: 12,
  height: 12,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 6,
  border: `1px solid ${cssVar('textSubdued')}`,
  marginBottom: 2,

  '&::before': {
    content: '""',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
});

export const PlanBadge = styled.span(p10Medium, {
  padding: '3px 4px 2px',
  borderRadius: 4,
  backgroundColor: componentCssVars('RequiresPremium'),
  color: componentCssVars('RequiresPremiumText'),
});

export const PlanPrice = styled.span<PlanContainerProps>((props) => [
  {
    textAlign: props.bigModal ? 'left' : 'right',
    color: cssVar('textHeavy'),
    fontSize: props.bigModal ? 32 : 'inherit',
    fontWeight: props.bigModal ? '600' : 'inherit',
  },
]);

export const PlanPriceSuffix = styled.span(p13Medium, {
  textAlign: 'right',
  color: cssVar('textSubdued'),
});

export const PlanIncludeTitle = styled.p(p13Medium, {
  color: cssVar('textHeavy'),
  fontWeight: 'light',
  margin: '8px 0px',
});

export const PlanIncluded = styled.li(p13Regular, {
  display: 'flex',
  alignItems: 'center',
  lineHeight: '24px',
  '& svg': {
    width: 10,
    height: 10,
    marginRight: 8,
  },
});

export const PlanDescription = styled.span<PlanContainerProps>(
  p13Medium,
  (props) => [
    {
      textAlign: 'left',
      lineHeight: props.bigModal ? '18px' : 'normal',
      fontWeight: props.bigModal ? 'lighter' : 'regular',
    },
  ]
);

export const ButtonContainer = styled.div({
  display: 'inline-flex',
  gap: 8,
});

export const SelectedPlanContainer = styled.div(p13Regular, {
  backgroundColor: cssVar('backgroundDefault'),
  padding: '16px 0 16px 16px',
  borderRadius: '12px',
});

export const Label = styled.span(p13Medium, {
  color: cssVar('stateOkText'),
});

export const PlanDetailsPayment = styled.div({
  display: 'grid',
  gridTemplateColumns: 'auto 120px',
  gridTemplateRows: 'auto auto',
  gap: '10px',
  maxHeight: '104px',
  overflow: 'auto',
});

export const FakePlanItem = styled.div({
  width: '100%',
  padding: 16,
  borderRadius: 12,
  display: 'grid',
  gap: 4,
  backgroundColor: componentCssVars('PlansButtonDefaultColor'),
  border: `1px solid`,
  borderColor: componentCssVars('PlansButtonBorder'),
  // to compensate the 8px gap from the plan container
  marginTop: '-8px',
});

export const PaymentMethodTitle = styled.p(p16Medium, {
  color: cssVar('stateOkText'),
  paddingTop: '24px',
  marginBottom: '16px',
});

export const PaymentFormWrapper = styled.div(
  {
    padding: 12,
    borderRadius: 12,
    width: '100%',
    maxHeight: 'min(60vh, 640px)',
    // we need hardcoded color to match stripe checkout page in dark mode
    backgroundColor: grey100.hex,
  },
  deciOverflowYStyles
);

export const PlanConfirmationDetails = styled.div(p12Regular, {
  display: 'grid',
  gridTemplateColumns: 'auto 120px',
  gridTemplateRows: 'auto auto',
  gap: '12px',
  marginBottom: '54px',
});

export const PlanConfirmationDescription = styled.p(p14Regular, {
  color: cssVar('textSubdued'),
});
