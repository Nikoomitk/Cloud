import { Routes, Route } from 'react-router';
import { ErrorBoundary } from 'react-error-boundary';
import { ErrorFallback } from './components/ErrorFallback';
import { LoginManager } from './utils/LoginManager';
import { Navbar } from './components/Navbar';
import { Profile } from './pages/Profile';
import { Home } from './pages/Home';
import { Cloud } from './pages/Cloud';
import { Impressum } from './pages/legal/Impressum';
import { PrivacyPolicy } from './pages/legal/PrivacyPolicy';
import './styles/general.css';

/**
 * App (Root Component)
 * --------------------
 * This is the main entry point for the entire frontend application.
 *
 * Responsibilities:
 *  - Wraps the whole UI in a global ErrorBoundary to catch unexpected runtime errors.
 *  - Initializes authentication/session state via LoginManager.
 *  - Renders the persistent navigation bar.
 *  - Defines all client-side routes (React Router).
 *
 * Routing Behavior:
 *  "/"          - Home page
 *  "/cloud"     - Cloud notes & file storage
 *  "/profile"   - User account details
 *  "/impressum" - Impressum
 *  "/privacy"   - Privacy-Policy
 *  "*"          - Fallback: also Home (acts as a wildcard route)
 */
function App() {
    return (
        <ErrorBoundary FallbackComponent={ErrorFallback}>
            <LoginManager>
                <Navbar />

                <Routes>
                    <Route path="*" element={<Home />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/cloud" element={<Cloud />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/impressum" element={<Impressum />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                </Routes>
            </LoginManager>
        </ErrorBoundary>
    );
}

export default App;
