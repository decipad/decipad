import { Type } from '@decipad/language';
import { LiveDocComponent } from '../interface';
import { NotFoundComponent } from './NotFound';
import { Number } from './Number';

const defaultComponentsPerType: Record<string, LiveDocComponent> = {
  number: Number,
};

export function defaultComponentForType(type: Type): LiveDocComponent {
  const typeName = type.toBasicString();
  return defaultComponentsPerType[typeName] ?? NotFoundComponent;
}
