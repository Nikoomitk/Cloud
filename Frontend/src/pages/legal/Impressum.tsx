import '../../styles/legal.css';

/**
 * Impressum Page
 * ----------------
 * Legally required page under German law (Telemediengesetz).
 * Must be accessible from every page and must explicitly be called "Impressum".
 *
 * This page contains:
 *  - Provider identification
 *  - Contact information
 *  - Liability notes
 *  - Copyright notice
 *
 * Content is static and kept intentionally simple.
 */
export function Impressum() {
    return (
        <main className="legal">
            <div className="page-title">
                <h1>Impressum</h1>
            </div>

            <div className="legal-page">
                <h2>Angaben gemäß § 5 TMG</h2>
                <p>
                    Nikolas Baumgartner
                    <br />
                    Schubartstraße 11
                    <br />
                    71106 Magstadt
                    <br />
                    Deutschland
                </p>

                <h2>Kontakt</h2>
                <p>
                    E-Mail:{' '}
                    <a href="mailto:niko.website24@gmail.com">
                        niko.website24@gmail.com
                    </a>
                </p>

                <h2>Haftung für Inhalte</h2>
                <p>
                    Als Diensteanbieter bin ich gemäß § 7 Abs.1 TMG für eigene
                    Inhalte auf diesen Seiten nach den allgemeinen Gesetzen
                    verantwortlich. Nach §§ 8 bis 10 TMG bin ich jedoch nicht
                    verpflichtet, übermittelte oder gespeicherte fremde
                    Informationen zu überwachen oder nach Umständen zu forschen,
                    die auf eine rechtswidrige Tätigkeit hinweisen.
                </p>

                <h2>Haftung für Links</h2>
                <p>
                    Diese Website enthält ggf. Links zu externen Webseiten
                    Dritter, auf deren Inhalte ich keinen Einfluss habe. Deshalb
                    kann ich für diese fremden Inhalte keine Gewähr übernehmen.
                </p>

                <h2>Urheberrecht</h2>
                <p>
                    Die durch mich erstellten Inhalte und Werke auf diesen
                    Seiten unterliegen dem deutschen Urheberrecht. Die
                    Vervielfältigung, Bearbeitung oder Verbreitung außerhalb der
                    Grenzen des Urheberrechts bedarf meiner schriftlichen
                    Zustimmung.
                </p>
            </div>
        </main>
    );
}
