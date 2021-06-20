import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_WORKSPACES, Workspaces } from '@decipad/queries';
import { useHistory } from 'react-router-dom';

const Home = () => {
  const query = useQuery<Workspaces>(GET_WORKSPACES);
  const history = useHistory();

  useEffect(() => {
    query.refetch().then((res) => {
      if (res.data.workspaces.length > 0) {
        history.push(`/workspaces/${res.data.workspaces[0].id}`);
      }
    });
  }, [history, query]);

  return null;
};

export default Home;
