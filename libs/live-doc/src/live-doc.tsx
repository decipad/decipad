import { Type, Value } from '@decipad/language';
import { defaultComponentForType } from './components';

interface LiveValueProps {
  type: Type;
  componentName?: string; // unique string for every component (@decipad/rgb)
  onValueChange: (newValue: Value) => void;
  value: Value;
}

// entry point for the
export const LiveValue = ({ type, value, onValueChange }: LiveValueProps) => {
  const { component: Component } = defaultComponentForType(type);
  return <Component value={value} onChange={onValueChange} />;
};
