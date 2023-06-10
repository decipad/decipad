import {
  ELEMENT_INTEGRATION,
  createTPluginFactory,
} from '@decipad/editor-types';
import { lazy } from 'react';

export const loadIntegrationBlock = () =>
  import(
    /* webpackChunkName: "integration-block" */ '../Integration/IntegrationBlock'
  );
const IntegrationBlock = lazy(loadIntegrationBlock);

export const createIntegrationPlugin = createTPluginFactory({
  key: ELEMENT_INTEGRATION,
  isElement: true,
  component: IntegrationBlock,
});
