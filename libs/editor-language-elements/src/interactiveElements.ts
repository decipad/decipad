import { InteractiveLanguageElement } from './types';
import { Input } from './Input';
import { Table } from './Table';
import { CodeBlock } from './CodeBlock';
import { Plot } from './Plot';

// Register new interactive elements here:

const interactiveElements: InteractiveLanguageElement[] = [
  CodeBlock,
  Input,
  Table,
  Plot,
];

type InteractiveElementRegistry = Record<string, InteractiveLanguageElement>;

export const interactiveElementsByElementType: InteractiveElementRegistry =
  interactiveElements.reduce((registry, ie) => {
    // eslint-disable-next-line no-param-reassign
    registry[ie.type] = ie;
    return registry;
  }, {} as InteractiveElementRegistry);
