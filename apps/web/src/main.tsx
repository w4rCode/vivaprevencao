import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import DemoApp from './DemoApp';
import DemoNotice from './components/DemoNotice';
import ReadingControls from './components/ReadingControls';
import '@fontsource-variable/hanken-grotesk';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoNotice />
    <DemoApp />
    <ReadingControls />
  </StrictMode>,
);
