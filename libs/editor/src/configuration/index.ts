import { createPlateOptions } from '@udecode/plate';
import {
  createPlateComponents,
  PlateComponents,
  CreatePlateComponentsProps,
} from '../utils/createPlateComponents';

export * from './plugins';

export const options = createPlateOptions();

export const createComponents = (
  props: CreatePlateComponentsProps
): PlateComponents => createPlateComponents(props);
