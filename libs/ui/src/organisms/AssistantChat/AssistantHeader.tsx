/* eslint decipad/css-prop-named-variable: 0 */
import * as styles from './styles';

type AssistantHeaderProps = {
  onClear: () => void;
};

export const AssistantHeader: React.FC<AssistantHeaderProps> = ({
  onClear,
}) => (
  <div css={styles.assistantHeaderWrapper}>
    <h1 css={styles.assistantHeaderTitle}>AI Assistant</h1>
    <button css={styles.assistantHeaderButton} onClick={onClear}>
      Clear
    </button>
  </div>
);
