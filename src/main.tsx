import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { TimerProvider } from './context/TimerContext';
import { ActivitiesProvider } from './context/ActivitiesContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <ActivitiesProvider>
        <TimerProvider>
          <App />
        </TimerProvider>
      </ActivitiesProvider>
    </AuthProvider>
  </React.StrictMode>
);
