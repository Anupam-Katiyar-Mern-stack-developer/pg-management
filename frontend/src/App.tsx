// src/App.tsx
import React from 'react';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store } from './store';
import { AuthProvider } from './context/AuthContext';
import { router } from './routes';
import { SiteSettingsProvider } from './context/SiteSettingsContext';

export const App: React.FC = () => {
  return (
    // Redux <Provider store={store}> ke andar wrap karo:
    <Provider store={store}>
      <SiteSettingsProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </SiteSettingsProvider>
    </Provider>
  );
};

export default App;