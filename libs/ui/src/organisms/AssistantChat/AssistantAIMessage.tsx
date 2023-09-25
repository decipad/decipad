/* eslint decipad/css-prop-named-variable: 0 */
import * as styles from './styles';
import { Remark } from 'react-remark';

type AssistantAIMessageProps = {
  readonly text: string;
};

export const AssistantAIMessage: React.FC<AssistantAIMessageProps> = ({
  text,
}) => {
  return (
    <div css={styles.aiMessageWrapper}>
      <div css={styles.aiMessageAvatar} />
      <div css={styles.aiMessageContent}>
        <Remark>{text}</Remark>
      </div>
    </div>
  );
};
