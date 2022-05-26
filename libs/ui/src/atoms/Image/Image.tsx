import { css } from '@emotion/react';
import { blockAlignment } from '../../styles';

const { paddingTop } = blockAlignment.image;
const styles = css(blockAlignment.image.typography, {
  paddingTop,
});

interface ImageProps {
  readonly url: string;
  readonly alt?: string;
  readonly desc?: string;
}

export const Image = ({ url, alt }: ImageProps): ReturnType<React.FC> => {
  return (
    <div css={styles}>
      <img src={url} alt={alt}></img>
    </div>
  );
};
