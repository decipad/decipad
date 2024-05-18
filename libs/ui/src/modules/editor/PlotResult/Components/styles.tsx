import { cssVar, grey500, transparency } from 'libs/ui/src/primitives';

const shadow1 = transparency(grey500, 0.02).rgba;
const shadow2 = transparency(grey500, 0.08).rgba;

export const chartToolTipStyle = {
  padding: 10,
  backgroundColor: cssVar('backgroundAccent'),
  boxShadow: `0px 1px 2px ${shadow1}, 0px 2px 12px ${shadow2}`,
  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: '8px',
};
