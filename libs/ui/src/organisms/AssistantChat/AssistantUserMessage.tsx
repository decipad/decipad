/* eslint decipad/css-prop-named-variable: 0 */
import * as styles from './styles';

type AssistantUserMessageProps = {
  readonly text: string;
};

export const AssistantUserMessage: React.FC<AssistantUserMessageProps> = ({
  text,
}) => {
  return (
    <div css={styles.userMessageWrapper}>
      <div css={styles.userMessageAvatar} />
      <div css={styles.userMessageContent}>
        <p>{text}</p>
      </div>
    </div>
  );
};
