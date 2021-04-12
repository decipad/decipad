import React from 'react';
import { Dashboard } from '../components/Dashboard/Dashboard';
import { Login } from '../components/Login/Login';
import { DeciRuntimeProvider, DeciRuntimeConsumer } from '@decipad/ui'

const Home = () => {
  <DeciRuntimeConsumer>
    {( runtime ) => {
      if (runtime === null) {
        return <Login />
      }
      return <Dashboard />
    }}
  </DeciRuntimeConsumer>
};

export default Home;
