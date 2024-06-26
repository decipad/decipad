import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { SessionProvider } from 'next-auth/react';

const App = () => {
  return (
    // <SessionProvider>
    //   <BrowserRouter>
    //     <Routes>
    //       <Route path="/" element={<Navigate to="/performance" />} />
    //       <Route path="/performance" element={<h1>Hello!</h1>} />
    //     </Routes>
    //   </BrowserRouter>
    // </SessionProvider>
    <h1>Hello!</h1>
  );
};

export default App;
