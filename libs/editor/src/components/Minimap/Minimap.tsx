import { useResults } from '@decipad/react-contexts';
import { atoms } from '@decipad/ui';

const minimapStyle = {
  width: '300px',
  padding: '24px',
  position: 'relative',
} as const;
const minimapStickyPartStyle = {
  position: 'sticky',
  top: '24px',
} as const;
const minimapTitleStyle = {
  fontSize: '24px',
};

export const Minimap: React.FC = () => {
  const results = useResults();

  return (
    <div css={minimapStyle}>
      <div css={minimapStickyPartStyle}>
        <h4 css={minimapTitleStyle}>Data Summary</h4>
        <ul>
          {Object.entries(results.blockResults).map(([blockId, result]) => {
            const variableName = result.results[0]?.variableName;
            if (variableName) {
              return (
                <li key={blockId}>
                  <atoms.CodeVariable>
                    {result.results[0]?.variableName}
                  </atoms.CodeVariable>
                </li>
              );
            }
            return null;
          })}
        </ul>
      </div>
    </div>
  );
};
