import { useState } from 'react';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import './App.css';
import { RequireSession } from '../../frontend/src/meta/authentication/RequireSession';
import { Homepage } from './Homepage';

function App() {
  return (
    <>
      <Homepage></Homepage>
    </>
  );
}

export default App;
