//
// main.jsx
// Entry point React — render App ke dalam #root di index.html.
// StrictMode dinonaktifkan untuk menghindari double-render saat development
// yang bisa menyebabkan bug pada beberapa library pihak ketiga.
//

import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <App />
);
