import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './RootApp';
import LandscapeGate from './LandscapeGate';
import './style.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><LandscapeGate><App/></LandscapeGate></React.StrictMode>);
