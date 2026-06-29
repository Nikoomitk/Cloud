import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAuthContext } from '../contexts/AuthContext';
import { LoginDialog } from './dialogs/LoginDialog';
import '../styles/Navbar.css';

/**
 * Responsive sidebar navigation component.
 *
 * Features:
 *  - Shows a collapsible sidebar (mobile-friendly)
 *  - Displays different menu items depending on login state
 *  - Integrates global login and logout logic
 *  - Can open a login modal dialog when user is not authenticated
 */
export function Navbar() {
    const { loginInfo, logout } = useAuthContext();

    const [showFullNavbar, setShowFullNavbar] = useState(true);
    const [showNavMenu, setShowNavMenu] = useState(false);
    const [showLoginDialog, setShowLoginDialog] = useState(false);

    /**
     * Handles responsive behavior.
     *
     * If the screen width is ≤ 800px, the sidebar switches to "open" mode.
     * On larger screens, the sidebar defaults to minimized unless toggled.
     */
    const handleResize = () => {
        if (window.innerWidth <= 800) {
            setShowFullNavbar(true);
        } else {
            if (!showFullNavbar) {
                setShowNavMenu(false);
            }
        }
    };

    /**
     * Toggles the sidebar open/closed.
     *
     * Also ensures the nav submenu is synchronized.
     */
    const toggleSidebar = () => {
        if (showNavMenu) {
            setShowNavMenu(!showNavMenu);
        }
        setShowFullNavbar(!showFullNavbar);
    };

    /**
     * Toggles the sidebar submenu open/closed.
     */
    const toggleSubMenu = () => {
        if (!showFullNavbar) {
            setShowFullNavbar(!showFullNavbar);
        }
        setShowNavMenu(!showNavMenu);
    };

    /**
     * Attach resize listener on mount and clean up on unmount.
     */
    useEffect(() => {
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <>
            <nav className={showFullNavbar ? 'sidebar' : 'sidebar close'}>
                <ul>
                    <li>
                        <span className="logo">Website</span>
                        <button id="toggle-btn" onClick={toggleSidebar}>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="24px"
                                viewBox="0 -960 960 960"
                                width="24px"
                                fill="#5f6368"
                            >
                                <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
                            </svg>
                        </button>
                    </li>

                    {/* Home */}
                    <li>
                        <Link to="/">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="24px"
                                viewBox="0 -960 960 960"
                                width="24px"
                                fill="#5f6368"
                            >
                                <path d="M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Zm320-350Z" />
                            </svg>
                            <span>Home</span>
                        </Link>
                    </li>

                    {/* Cloud */}
                    {loginInfo && (
                        <li>
                            <Link to="/cloud">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="24px"
                                    viewBox="0 -960 960 960"
                                    width="24px"
                                    fill="#e3e3e3"
                                >
                                    <path d="M260-160q-91 0-155.5-63T40-377q0-78 47-139t123-78q25-92 100-149t170-57q117 0 198.5 81.5T760-520q69 8 114.5 59.5T920-340q0 75-52.5 127.5T740-160H260Zm0-80h480q42 0 71-29t29-71q0-42-29-71t-71-29h-60v-80q0-83-58.5-141.5T480-720q-83 0-141.5 58.5T280-520h-20q-58 0-99 41t-41 99q0 58 41 99t99 41Zm220-240Z" />
                                </svg>
                                <span>Cloud</span>
                            </Link>
                        </li>
                    )}

                    {/* Profil */}
                    {loginInfo && (
                        <li>
                            <Link to="/profile">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="24px"
                                    viewBox="0 -960 960 960"
                                    width="24px"
                                    fill="#e3e3e3"
                                >
                                    <path d="M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93Zm246-164q-59 0-99.5-40.5T340-580q0-59 40.5-99.5T480-720q59 0 99.5 40.5T620-580q0 59-40.5 99.5T480-440Zm0 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q53 0 100-15.5t86-44.5q-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160Zm0-360q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17Zm0-60Zm0 360Z" />
                                </svg>
                                <span>Profile</span>
                            </Link>
                        </li>
                    )}

                    {/* Legal - Submenu */}
                    <li>
                        <button
                            className={
                                showNavMenu
                                    ? 'dropdown-btn rotate'
                                    : 'dropdown-btn'
                            }
                            onClick={toggleSubMenu}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="24px"
                                viewBox="0 -960 960 960"
                                width="24px"
                                fill="#e3e3e3"
                            >
                                <path d="m480-80-10-120h-10q-142 0-241-99t-99-241q0-142 99-241t241-99q71 0 132.5 26.5t108 73q46.5 46.5 73 108T800-540q0 75-24.5 144t-67 128q-42.5 59-101 107T480-80Zm80-146q71-60 115.5-140.5T720-540q0-109-75.5-184.5T460-800q-109 0-184.5 75.5T200-540q0 109 75.5 184.5T460-280h100v54Zm-101-95q17 0 29-12t12-29q0-17-12-29t-29-12q-17 0-29 12t-12 29q0 17 12 29t29 12Zm-29-127h60q0-30 6-42t38-44q18-18 30-39t12-45q0-51-34.5-76.5T460-720q-44 0-74 24.5T344-636l56 22q5-17 19-33.5t41-16.5q27 0 40.5 15t13.5 33q0 17-10 30.5T480-558q-35 30-42.5 47.5T430-448Zm30-65Z" />
                            </svg>
                            <span>Rechtliches</span>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="24px"
                                viewBox="0 -960 960 960"
                                width="24px"
                                fill="#e8eaed"
                            >
                                <path d="M480-361q-8 0-15-2.5t-13-8.5L268-556q-11-11-11-28t11-28q11-11 28-11t28 11l156 156 156-156q11-11 28-11t28 11q11 11 11 28t-11 28L508-372q-6 6-13 8.5t-15 2.5Z" />
                            </svg>
                        </button>
                        <ul
                            className={
                                showNavMenu ? 'sub-menu show' : 'sub-menu'
                            }
                        >
                            <div>
                                <li>
                                    <Link to="/impressum">
                                        <span>Impressum</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/privacy">
                                        <span>Datenschutz</span>
                                    </Link>
                                </li>
                            </div>
                        </ul>
                    </li>

                    {/* Login */}
                    <li>
                        {loginInfo ? (
                            <Link to="#" onClick={logout}>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="24px"
                                    viewBox="0 -960 960 960"
                                    width="24px"
                                    fill="#1f1f1f"
                                >
                                    <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h280v80H200Zm440-160-55-58 102-102H360v-80h327L585-622l55-58 200 200-200 200Z" />
                                </svg>
                                <span>Logout</span>
                            </Link>
                        ) : (
                            <Link
                                to="#"
                                onClick={() => setShowLoginDialog(true)}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="24px"
                                    viewBox="0 -960 960 960"
                                    width="24px"
                                    fill="#1f1f1f"
                                >
                                    <path d="M480-120v-80h280v-560H480v-80h280q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H480Zm-80-160-55-58 102-102H120v-80h327L345-622l55-58 200 200-200 200Z" />
                                </svg>
                                <span>Login</span>
                            </Link>
                        )}
                    </li>
                </ul>
            </nav>

            {showLoginDialog && (
                <LoginDialog
                    showDialog={showLoginDialog}
                    closeDialog={() => setShowLoginDialog(false)}
                />
            )}
        </>
    );
}
