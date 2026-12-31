import { createRoot } from 'react-dom/client';
import './styles/legacy.css';
import './styles/app.css';
import './styles/polish.css';
import './styles/reading.css';
import './styles/roadmap.css';
import './styles/admin.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
