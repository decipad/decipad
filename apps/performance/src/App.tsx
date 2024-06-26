import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { SessionProvider } from 'next-auth/react';
import { Homepage } from './Homepage';
import { RequireSession } from '@decipad/frontend/src/meta/authentication/RequireSession';

const App = () => {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/performance" />} />
          <Route
            path="/performance"
            element={
              <RequireSession>
                <Homepage />
              </RequireSession>
            }
          />
          <Route
            path="/performance/tests/:testId"
            element={<PerformanceTest />}
          />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
};

export default App;
