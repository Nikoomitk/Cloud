import { useAuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router';
import '../styles/home.css';

/**
 * Landing page after successful login.
 * Displays main navigation shortcuts (e.g., Cloud, future features).
 */
export function Home() {
    const { loginInfo } = useAuthContext();
    const navigate = useNavigate();

    const handleNavigation = (path: string) => {
        if (!loginInfo) {
            alert('Anmeldung erforderlich');
            return;
        }

        navigate(path);
    };

    return (
        <main className="home">
            <div className="page-title">
                <h1>Willkommen</h1>
            </div>

            <div className="container-box">
                <button
                    className="container ref"
                    onClick={() => handleNavigation('/cloud')}
                >
                    <p>
                        <strong>Cloud öffnen</strong>
                    </p>
                </button>

                <button
                    className="container ref"
                    onClick={() => handleNavigation('/')}
                >
                    <p>
                        <strong>Coming Soon..</strong>
                    </p>
                </button>
            </div>
        </main>
    );
}
