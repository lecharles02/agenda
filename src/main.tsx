import { createRoot } from 'react-dom/client'
import { lazy, Suspense } from 'react'
import './index.css'

// Carregamento lazy do componente App
const App = lazy(() => import('./App.tsx'))

// Service Worker registration - temporarily disabled for mobile debugging
// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     navigator.serviceWorker.register('/sw.js')
//       .then(registration => {
//         console.log('SW registered: ', registration);
//       })
//       .catch(registrationError => {
//         console.log('SW registration failed: ', registrationError);
//       });
//   });
// }

// Renderização com Suspense para melhor experiência de carregamento
createRoot(document.getElementById("root")!).render(
  <Suspense fallback={<div className="flex h-screen w-full items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div></div>}>
    <App />
  </Suspense>
);
