import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthContext } from '../contexts/AuthContext';
import { fetchUserInfo } from '../services/userService';
import { CustomButton } from '../components/htmlElements/CustomButton';
import { env } from '../config/configENV';
import { USER_RULES } from '../config/validationRules';
import { UserResource } from '../core/Resources';
import '../styles/profile.css';

/**
 * Profile Page
 * ---------------------------------------------------------
 * Shows personal account information for the logged-in user.
 * Users can:
 *   - view stored profile details
 *   - enter edit mode to modify personal information
 *   - change their password (security section)
 *   - see their used cloud storage
 *
 * Note: update functionality is not implemented yet (handleEditSubmit).
 */
export function Profile() {
    const { loginInfo } = useAuthContext();
    const navigate = useNavigate();

    // Fetched user data from the backend
    const [userInfo, setUserInfo] = useState<UserResource | null>(null);

    // Toggles for the two independent editing areas
    const [editModeInfos, setEditModeInfos] = useState(false);
    const [editModeSecurity, setEditModeSecurity] = useState(false);

    // Input field states when user enters edit mode
    const [username, setUsername] = useState('');
    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [mail, setMail] = useState('');
    const [birthdate, setBirthdate] = useState('');

    // Password editing fields
    const [passwordOld, setPasswordOld] = useState('');
    const [password, setPassword] = useState('');
    const [passwordCheck, setPasswordCheck] = useState('');
    // const [errorMSG, setErrorMSG] = useState('');

    /**
     * Fetches all notes belonging to the authenticated user.
     */
    const loadUserInfo = async () => {
        if (!loginInfo) return;

        try {
            const user = await fetchUserInfo(loginInfo.id);
            if (!user) return null;

            setUserInfo(user);
        } catch (err) {
            console.log(err);
            // TODO: filter app-error
        }
    };

    /**
     * Toggles info edit mode and pre-fills the form fields.
     */
    const handleEditModeInfos = () => {
        if (!userInfo) return;
        if (editModeInfos) {
            setEditModeInfos(false);
            return;
        }

        // Pre-fill input fields with current user info
        setUsername(userInfo.username);
        setFirstname(userInfo.firstname);
        setLastname(userInfo.lastname);
        setMail(userInfo.mail);
        setBirthdate(userInfo.birthdate);
        setEditModeInfos(true);
    };

    /**
     * Toggles password edit mode and clears password inputs.
     */
    const handleEditModeSecurity = () => {
        if (!userInfo) return;
        if (editModeSecurity) {
            setEditModeSecurity(false);
            return;
        }

        setPassword('');
        setPasswordCheck('');
        setEditModeSecurity(true);
    };

    /**
     * TODO: API call missing.
     * Will send updated profile info or updated password to backend.
     */
    const handleEditSubmit = async () => {
        alert('not implemented yet');
    };

    /**
     * Synchronizes the loaded user information with localStorage.
     * This keeps the Profile page fast when revisited
     * and prevents unnecessary backend requests.
     */
    useEffect(() => {
        if (userInfo) {
            localStorage.setItem('user_information', JSON.stringify(userInfo));
        }
    }, [userInfo]);

    /**
     * On component mount:
     * - Ensure user is logged in
     * - Load profile info from cache if available
     * - Otherwise fetch from server
     *
     * This pattern matches the same caching mechanism used in Cloud.tsx.
     */
    useEffect(() => {
        const getUserInfo = async () => {
            if (!loginInfo) {
                navigate('/');
                return;
            }

            const cache = localStorage.getItem('user_information');
            if (cache) {
                setUserInfo(JSON.parse(cache));
                return;
            }

            loadUserInfo();
        };
        getUserInfo();
    }, [loginInfo]);

    if (!loginInfo) return null;

    return (
        <main className="profile">
            <div className="page-title">
                <h1>Account Details</h1>
            </div>

            {userInfo && (
                <>
                    <div className="container account-details">
                        <div className="container-title">
                            <p className="label-title">
                                Persönliche Informationen
                            </p>
                            {!editModeInfos && (
                                <button
                                    className="edit-btn"
                                    onClick={handleEditModeInfos}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        height="24px"
                                        viewBox="0 -960 960 960"
                                        width="24px"
                                        fill="#e3e3e3"
                                    >
                                        <path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        <div className="info-item">
                            <p className="label">Username:</p>
                            {editModeInfos ? (
                                <input
                                    className="value-input"
                                    value={username}
                                    required
                                    placeholder="Gib einen Benutzernamen ein.."
                                    minLength={USER_RULES.USERNAME_MIN_LENGTH}
                                    maxLength={USER_RULES.USERNAME_MAX_LENGTH}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                />
                            ) : (
                                <p className="value">{userInfo.username}</p>
                            )}
                        </div>
                        <div className="info-item">
                            <p className="label">Email:</p>
                            {editModeInfos ? (
                                <input
                                    className="value-input"
                                    value={mail}
                                    required
                                    placeholder="Gib deine E-Mail-Adresse ein.."
                                    // minLength={}
                                    // maxLength={}
                                    onChange={(e) => setMail(e.target.value)}
                                />
                            ) : (
                                <p className="value">{userInfo.mail}</p>
                            )}
                        </div>
                        <div className="info-item">
                            <p className="label">Vorname:</p>
                            {editModeInfos ? (
                                <input
                                    className="value-input"
                                    value={firstname}
                                    required
                                    placeholder="Gib deinen Vornamen ein.."
                                    minLength={USER_RULES.FIRSTNAME_MIN_LENGTH}
                                    maxLength={USER_RULES.FIRSTNAME_MAX_LENGTH}
                                    onChange={(e) =>
                                        setFirstname(e.target.value)
                                    }
                                />
                            ) : (
                                <p className="value">{userInfo.firstname}</p>
                            )}
                        </div>
                        <div className="info-item">
                            <p className="label">Nachname:</p>
                            {editModeInfos ? (
                                <input
                                    className="value-input"
                                    value={lastname}
                                    required
                                    placeholder="Gib deinen Nachnamen ein.."
                                    minLength={USER_RULES.LASTNAME_MIN_LENGTH}
                                    maxLength={USER_RULES.LASTNAME_MAX_LENGTH}
                                    onChange={(e) =>
                                        setLastname(e.target.value)
                                    }
                                />
                            ) : (
                                <p className="value">{userInfo.lastname}</p>
                            )}
                        </div>
                        <div className="info-item">
                            <p className="label">Geburtsdatum:</p>
                            {editModeInfos ? (
                                <input
                                    className="value-input"
                                    value={birthdate}
                                    required
                                    placeholder="Gib deinen Geburtstag ein.."
                                    minLength={USER_RULES.BIRTHDATE_LENGTH}
                                    maxLength={USER_RULES.BIRTHDATE_LENGTH}
                                    onChange={(e) =>
                                        setBirthdate(e.target.value)
                                    }
                                />
                            ) : (
                                <p className="value">{userInfo.birthdate}</p>
                            )}
                        </div>
                        <div className="info-item">
                            <p className="label">Speicher: </p>
                            <p className="value">
                                {userInfo.usedStorage
                                    ? (
                                          userInfo.usedStorage /
                                          1024 /
                                          1024
                                      ).toFixed(2)
                                    : 0}{' '}
                                / {env.STORAGE_UNITS_PER_USER} MB
                            </p>
                        </div>

                        {editModeInfos && (
                            <div className="interaction-container">
                                <CustomButton
                                    text="Speichern"
                                    customSize="small"
                                    onClick={handleEditSubmit}
                                />
                                <CustomButton
                                    customSize="small"
                                    text="Abbrechen"
                                    onClick={() => setEditModeInfos(false)}
                                />
                            </div>
                        )}
                    </div>

                    <div className="container account-details">
                        <div className="container-title">
                            <p className="label-title">Sicherheit</p>
                            {!editModeSecurity && (
                                <button
                                    className="edit-btn"
                                    onClick={handleEditModeSecurity}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        height="24px"
                                        viewBox="0 -960 960 960"
                                        width="24px"
                                        fill="#e3e3e3"
                                    >
                                        <path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        <div className="info-item password">
                            <p className="label">Passwort:</p>
                            {editModeSecurity ? (
                                <div className="password-inputs">
                                    <input
                                        className="value-input"
                                        value={passwordOld}
                                        required
                                        placeholder="Gib dein altes Passwort ein.."
                                        minLength={
                                            USER_RULES.PASSWORD_MIN_LENGTH
                                        }
                                        maxLength={
                                            USER_RULES.PASSWORD_MAX_LENGTH
                                        }
                                        onChange={(e) =>
                                            setPasswordOld(e.target.value)
                                        }
                                    />
                                    <input
                                        className="value-input"
                                        value={password}
                                        required
                                        placeholder="Gib ein neues Passwort ein.."
                                        minLength={
                                            USER_RULES.PASSWORD_MIN_LENGTH
                                        }
                                        maxLength={
                                            USER_RULES.PASSWORD_MAX_LENGTH
                                        }
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                    />
                                    <input
                                        className="value-input"
                                        value={passwordCheck}
                                        required
                                        placeholder="Wiederhole dein neues Passwort.."
                                        minLength={
                                            USER_RULES.PASSWORD_MIN_LENGTH
                                        }
                                        maxLength={
                                            USER_RULES.PASSWORD_MAX_LENGTH
                                        }
                                        onChange={(e) =>
                                            setPasswordCheck(e.target.value)
                                        }
                                    />
                                </div>
                            ) : (
                                <p className="value">******************</p>
                            )}
                        </div>

                        {editModeSecurity && (
                            <div className="interaction-container">
                                <CustomButton
                                    text="Speichern"
                                    customSize="small"
                                    onClick={handleEditSubmit}
                                />
                                <CustomButton
                                    customSize="small"
                                    text="Abbrechen"
                                    onClick={() => setEditModeSecurity(false)}
                                />
                            </div>
                        )}
                    </div>
                </>
            )}

            {!userInfo && (
                <p className="no-content">
                    Keine Account Informationen verfügbar
                </p>
            )}
        </main>
    );
}
