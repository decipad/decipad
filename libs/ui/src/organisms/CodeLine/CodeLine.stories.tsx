import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { Result } from '@decipad/language';
import { docs } from '@decipad/routing';
import { CodeLine } from './CodeLine';
import { withCode } from '../../storybook-utils';

export default {
  title: 'Organisms / Editor / Code / Line',
  component: CodeLine,
  decorators: [withCode('[1, 2, 3]')],
  args: {
    children: '[1, 2, 3]',
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof CodeLine> & Result> = ({
  type,
  value,
  ...props
}) => <CodeLine {...props} result={{ type, value }} />;

export const WithHighlightedLine: Story<
  ComponentProps<typeof CodeLine> & Result
> = ({ type, value, ...props }) => (
  <CodeLine {...props} result={{ type, value }} />
);
WithHighlightedLine.args = {
  displayInline: true,
  highlight: true,
};

export const WithInlineResult: Story<ComponentProps<typeof CodeLine> & Result> =
  ({ type, value, ...props }) => (
    <CodeLine {...props} result={{ type, value }} />
  );
WithInlineResult.args = {
  displayInline: true,
};

export const WithClosedExpandedResult: Story<
  ComponentProps<typeof CodeLine> & Result
> = ({ type, value, ...props }) => (
  <CodeLine {...props} result={{ type, value }} />
);
WithClosedExpandedResult.args = {
  displayInline: true,
  displayExpanded: true,
};

export const WithOpenedExpandedResult: Story<
  ComponentProps<typeof CodeLine> & Result
> = ({ type, value, ...props }) => (
  <CodeLine {...props} result={{ type, value }} />
);
WithOpenedExpandedResult.args = {
  displayInline: true,
  displayExpanded: true,
  expand: true,
};

export const WithError: Story<ComponentProps<typeof CodeLine> & Result> = ({
  type,
  value,
  ...props
}) => <CodeLine {...props} result={{ type, value }} />;
WithError.args = {
  children: '[1, 2,',
  syntaxError: { message: 'Syntax Error', url: docs({}).$ },
};
