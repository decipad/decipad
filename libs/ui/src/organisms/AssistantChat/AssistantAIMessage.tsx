/* eslint decipad/css-prop-named-variable: 0 */
import { Tooltip } from '@decipad/ui';
import { AlignArrowLeft, Sparkles } from '../../icons';
import * as styles from './styles';
import { Remark } from 'react-remark';
import { Rate } from '@decipad/react-contexts';

type AssistantAIMessageProps = {
  readonly text: string;
  readonly hasInsertActions: boolean;
  readonly rating?: Rate;
  readonly handleInsert: () => void;
  readonly handleLikeResponse: () => void;
  readonly handleDislikeResponse: () => void;
  readonly handleRegenerateResponse: () => void;
};

export const AssistantAIMessage: React.FC<AssistantAIMessageProps> = ({
  text,
  rating,
  hasInsertActions,
  handleInsert,
  handleLikeResponse,
  handleDislikeResponse,
  handleRegenerateResponse,
}) => {
  return (
    <div css={styles.aiMessageWrapper}>
      <div css={styles.aiMessageAvatar}>
        <Sparkles />
      </div>
      <div css={styles.aiMessageContent}>
        <Remark>{text}</Remark>
        <div css={styles.aiMessageButtons}>
          <div css={styles.aiMessageButtonGroup}>
            <button
              onClick={handleLikeResponse}
              css={styles.aiMessageButton}
              disabled={rating === 'like'}
            >
              Like
            </button>
            <button
              onClick={handleDislikeResponse}
              css={styles.aiMessageButton}
              disabled={rating === 'dislike'}
            >
              Dislike
            </button>
          </div>
          <button
            onClick={handleRegenerateResponse}
            css={styles.aiMessageButton}
          >
            Regenerate Response
          </button>
        </div>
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
