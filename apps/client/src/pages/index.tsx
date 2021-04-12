import React from 'react';
import { Dashboard } from '../components/Dashboard/Dashboard';
import { Login } from '../components/Login/Login';
import { DeciRuntimeProvider, DeciRuntimeConsumer } from '@decipad/ui'

const Home = () => (
  <DeciRuntimeProvider>
    <DeciRuntimeConsumer>
      {(runtime) => {
        console.log('RUNTIME:', runtime)
        if (runtime === null) {
          return <Login />
        }
        return <Dashboard />
      }}
    </DeciRuntimeConsumer>
   </DeciRuntimeProvider>
);

export default Home;
