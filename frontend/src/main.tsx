import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/app.css';
import './styles/stage.css';
import './styles/narrative.css';
import './styles/story.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App dataBase={import.meta.env.BASE_URL + 'data/'} />
  </StrictMode>,
);
