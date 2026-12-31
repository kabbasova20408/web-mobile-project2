import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { UserProvider } from './context/UserContext';
import { FavouritesProvider } from './context/FavouritesContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <UserProvider>
        <FavouritesProvider>
          <App />
        </FavouritesProvider>
        </UserProvider>
    </BrowserRouter>
  </React.StrictMode>
);