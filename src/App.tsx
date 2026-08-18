import { KioskPage } from './pages/KioskPage';
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <KioskPage />
    </ErrorBoundary>
  );
}

export default App;
