import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { loadAnalytics } from './lib/track.js';
import './styles/tokens.css';
import './styles/app.css';
import './styles/page.css';

loadAnalytics();
createRoot(document.getElementById('root')).render(<App />);
