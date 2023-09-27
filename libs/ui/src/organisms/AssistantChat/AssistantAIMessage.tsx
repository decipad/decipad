/* eslint decipad/css-prop-named-variable: 0 */
import { Tooltip } from '@decipad/ui';
import { AlignArrowLeft, Sparkles } from '../../icons';
import * as styles from './styles';
import { Remark } from 'react-remark';

type AssistantAIMessageProps = {
  readonly text: string;
  readonly isGenerating: boolean;
  readonly hasInsertActions: boolean;
  readonly handleInsert: () => void;
  readonly handleStopGenerating: () => void;
};

export const AssistantAIMessage: React.FC<AssistantAIMessageProps> = ({
  text,
  isGenerating,
  hasInsertActions,
  handleInsert,
  handleStopGenerating,
}) => {
  return (
    <div css={styles.aiMessageWrapper}>
      <div css={styles.aiMessageAvatar}>
        <Sparkles />
      </div>
      <div css={styles.aiMessageContent}>
        <Remark>{text}</Remark>
        {isGenerating && (
          <button
            onClick={handleStopGenerating}
            css={styles.aiMessageStopButton}
          >
            Stop Generating
          </button>
        )}
        {hasInsertActions && (
          <Tooltip
            trigger={
              <button onClick={handleInsert} css={styles.aiMessageInsertButton}>
                <AlignArrowLeft />
              </button>
            }
          >
            <p css={styles.tooltipText}>
              Insert this calculation to the notebook and creates all necessary
              items
            </p>
          </Tooltip>
        )}
      </div>
    </div>
  );
};
