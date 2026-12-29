import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/sofia-sans';
import '@fontsource-variable/sofia-sans-condensed';
import App from './App.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Hittade inget #root-element');

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
