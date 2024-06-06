import { Trash } from 'libs/ui/src/icons';
import * as Styled from './styles';
import { useDataset, DatasetItemProps } from './hooks';

export const DatasetItem: React.FC<DatasetItemProps> = (props) => {
  const [text, callback] = useDataset(props);

  return (
    <Styled.Wrapper>
      <span>{text}</span>
      <div onClick={callback}>
        <Trash />
      </div>
    </Styled.Wrapper>
  );
};
