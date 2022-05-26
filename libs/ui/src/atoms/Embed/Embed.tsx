import { css } from '@emotion/react';
import { nanoid } from 'nanoid';
import { blockAlignment } from '../../styles';

const { paddingTop } = blockAlignment.embed;
const styles = css(blockAlignment.embed.typography, {
  paddingTop,
});

interface EmbedProps {
  readonly url: string;
}

export const Embed = ({ url }: EmbedProps): ReturnType<React.FC> => {
  return (
    <div css={styles}>
      <iframe src={url} title={`embed-${nanoid()}`}></iframe>
    </div>
  );
};
