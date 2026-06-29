import '../../styles/legal.css';

/**
 * PrivacyPolicy Page
 * -------------------
 * Displays the full data privacy statement required under EU GDPR.
 * This page is required when personal data is stored or processed.
 *
 * The content is static and does not include any dynamic logic.
 * No user interaction is needed here.
 */
export function PrivacyPolicy() {
    return (
        <main className="legal">
            <div className="page-title">
                <h1>Datenschutzerklärung</h1>
            </div>

            <div className="legal-page">
                <h2>1. Verantwortlicher</h2>
                <p>
                    Nikolas Baumgartner
                    <br />
                    Schubartstraße 11
                    <br />
                    71106 Magstadt
                    <br />
                    Deutschland
                    <br />
                    E-Mail:{' '}
                    <a href="mailto:niko.website24@gmail.com">
                        niko.website24@gmail.com
                    </a>
                </p>

                <h2>2. Erhebung und Speicherung personenbezogener Daten</h2>
                <p>
                    Diese Website speichert personenbezogene Daten
                    ausschließlich zum Zweck der Benutzerverwaltung (Login,
                    Accountfunktionen) und zur Bereitstellung der Notiz- und
                    Datei-Cloud.
                </p>
                <p>Gespeicherte Daten können enthalten:</p>
                <ul>
                    <li>Benutzername</li>
                    <li>E-Mail-Adresse</li>
                    <li>Geburtsdatum</li>
                    <li>Hochgeladene Dateien & Metadaten</li>
                    <li>Notizen</li>
                </ul>

                <h2>3. Cookies</h2>
                <p>
                    Diese Website verwendet ausschließlich technisch notwendige
                    Cookies:
                </p>
                <ul>
                    <li>
                        Ein HttpOnly JWT-Cookie zur Benutzer-Authentifizierung.
                    </li>
                </ul>
                <p>
                    Es werden keine Analyse-, Tracking- oder Marketing-Cookies
                    eingesetzt. Daher ist kein Cookie-Banner erforderlich.
                </p>

                <h2>4. Firebase Hosting & Firebase Storage</h2>
                <p>
                    Die Website wird über Google Firebase bereitgestellt. Es
                    können technisch notwendige Server-Logs von Firebase
                    anfallen (z. B. IP-Adresse, Zugriffsdaten). Diese dienen
                    ausschließlich der Sicherheit und Fehleranalyse und werden
                    nicht zu Marketingzwecken verwendet.
                </p>

                <h2>5. Weitergabe von Daten</h2>
                <p>
                    Es erfolgt keine Weitergabe personenbezogener Daten an
                    Dritte – außer wenn dies zur Erfüllung gesetzlicher
                    Pflichten erforderlich ist.
                </p>

                <h2>6. Rechte der betroffenen Person (DSGVO)</h2>
                <ul>
                    <li>Auskunft über gespeicherte personenbezogene Daten</li>
                    <li>Berichtigung oder Löschung</li>
                    <li>Einschränkung der Verarbeitung</li>
                    <li>Datenübertragbarkeit</li>
                    <li>Widerruf einer Einwilligung (falls zutreffend)</li>
                </ul>

                <h2>7. Kontakt bei Datenschutzfragen</h2>
                <p>
                    E-Mail:{' '}
                    <a href="mailto:niko.website24@gmail.com">
                        niko.website24@gmail.com
                    </a>
                </p>
            </div>
        </main>
    );
}
