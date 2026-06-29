import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useErrorBoundary } from 'react-error-boundary';
import { useAuthContext } from '../../contexts/AuthContext';
import {
	ValidationError,
	LoginCredentialsError,
} from '../../core/CustomErrors';
import { CustomButton } from '../htmlElements/CustomButton';
import { CustomInput } from '../htmlElements/CustomInput';
import { createUser, fetchLogin } from '../../services/userService';
import { USER_RULES } from '../../config/validationRules';
import '../../styles/loginDialog.css';

/**
 * LoginDialog
 *
 * Modal dialog used for:
 *   - User login
 *   - User registration (multi-step)
 *   - "Forgot password" placeholder workflow
 *
 * Features:
 *   - Client-side validation
 *   - Backend validation/error handling
 *   - Automatic closing when login succeeds
 *   - Switchable modes (login / register / forgot password)
 */
export function LoginDialog({
	showDialog,
	closeDialog,
}: {
	showDialog: boolean;
	closeDialog: () => void;
}) {
	const { loginInfo, setLoginInfo } = useAuthContext();
	const { showBoundary } = useErrorBoundary();

	// UI mode flags
	const [authProcessLogin, setAuthProcessLogin] = useState(true);
	const [authProcessRegister, setAuthProcessRegister] = useState(false);
	const [registerPage, setRegisterPage] = useState<1 | 2>(1);
	const [authProcessForgot, setAuthProcessForgot] = useState(false);

	// Form values
	const [loginIdentifier, setLoginIdentifier] = useState('');
	// const [loginIdentifier, setLoginIdentifier] = useState('niko24'); // für Testzwecke
	const [username, setUsername] = useState('');
	const [firstname, setFirstname] = useState('');
	const [lastname, setLastname] = useState('');
	const [mail, setMail] = useState('');
	const [birthdate, setBirthdate] = useState('');
	const [password, setPassword] = useState('');
	// const [password, setPassword] = useState('nNiko12345!n'); // für Testzwecke
	const [passwordCheck, setPasswordCheck] = useState('');

	// Error message shown for login attempts
	const [loginErrorMSG, setLoginErrorMSG] = useState('');

	/**
	 * Handles user login.
	 *
	 * Possible error outcomes:
	 *  - LoginCredentialsError → wrong username/password
	 *  - ValidationError → invalid input format
	 *  - Unexpected errors → forwarded to error boundary
	 */
	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const loginRes = await fetchLogin(loginIdentifier, password);
			setLoginInfo(loginRes);
			closeDialog();
		} catch (err) {
			if (err instanceof LoginCredentialsError) {
				setLoginErrorMSG(err.message);
				return;
			}

			if (err instanceof ValidationError) {
				setLoginErrorMSG('Validation Fehler');
				// TODO: show error in jsx elements?
				return;
			}

			showBoundary(err);
			setLoginInfo(false);
		}
	};

	/**
	 * Handles registration workflow.
	 * Currently disabled via alert and early return.
	 */
	const handleRegister = async (e: React.FormEvent) => {
		e.preventDefault();

		alert('Registrierung aktuell nicht möglich');
		return;

		if (password !== passwordCheck) {
			alert('pw not match');
			return;
		}

		const userBody = {
			username: username,
			firstname: firstname,
			lastname: lastname,
			mail: mail,
			birthdate: birthdate,
			password: password,
		};

		try {
			const userRes = await createUser(userBody);
			if (!userRes) return;

			console.log(
				`Registrierung erfolgreich. mail: ${userRes.mail}, password: ${password}`
			);
			setAuthProcessLogin(true);
			setAuthProcessRegister(false);
			setAuthProcessForgot(false);
		} catch (err) {
			// hier fehler filtern?
			showBoundary(err);
			setLoginInfo(false);
		}
	};

	/**
	 * Auto-close dialog if login becomes successful (e.g. via cookie refresh).
	 */
	useEffect(() => {
		if (loginInfo) closeDialog();
	}, [loginInfo, closeDialog]);

	if (!showDialog || loginInfo) return null;

	return (
		<div className="modal-overlay login" onClick={closeDialog}>
			<div
				className="modal-box login"
				onClick={(e) => e.stopPropagation()}
			>
				<button className="modal-close login" onClick={closeDialog}>
					×
				</button>

				<div className="dialog-body login">
					{/* Login */}
					{authProcessLogin && (
						<form onSubmit={handleLogin} className="active">
							<h2>Login</h2>

							<div className="input-box">
								<CustomInput
									type="text"
									value={loginIdentifier}
									placeholder="Username / E-mail-Adresse"
									required
									minLength={USER_RULES.IDENTIFIER_MIN_LENGTH}
									maxLength={USER_RULES.IDENTIFIER_MAX_LENGTH}
									onChange={(e) =>
										setLoginIdentifier(e.target.value)
									}
								/>
							</div>
							<div className="input-box">
								<CustomInput
									type="password"
									placeholder="Passwort"
									value={password}
									required
									minLength={USER_RULES.PASSWORD_MIN_LENGTH}
									maxLength={USER_RULES.PASSWORD_MAX_LENGTH}
									onChange={(e) =>
										setPassword(e.target.value)
									}
								/>
							</div>
							{loginErrorMSG && (
								<p className="loginErrorMessage">
									{loginErrorMSG}
								</p>
							)}
							<div className="button-container">
								<CustomButton text="Anmelden" type="submit" />
							</div>
							{/* angemeldet bleiben & Passwort vergessen */}
							<div className="remember-forgot">
								<p>
									<CustomInput
										className="checkbox"
										id="login-remember-checkbox"
										type="checkbox"
									></CustomInput>

									<label htmlFor="login-remember-checkbox">
										Angemeldet bleiben
									</label>
								</p>

								<Link
									to="#"
									className="forgot-link"
									onClick={() => {
										setAuthProcessLogin(false);
										setAuthProcessRegister(false);
										setAuthProcessForgot(true);
									}}
								>
									<span>Password vergessen?</span>
								</Link>
							</div>

							{/* <div className="login-register">
                                <p>
                                    Kein Konto?{' '}
                                    <Link
                                        to="#"
                                        className="register-link"
                                        onClick={() => {
                                            setAuthProcessLogin(false);
                                            setAuthProcessRegister(true);
                                            setAuthProcessForgot(false);
                                        }}
                                    >
                                        <span>Registrieren</span>
                                    </Link>
                                </p>
                            </div> */}
						</form>
					)}

					{/* Register */}
					{authProcessRegister && (
						<form onSubmit={handleRegister} className="active">
							<h2>Registrieren</h2>

							{registerPage === 1 && (
								<>
									<div className="input-box">
										<CustomInput
											type="text"
											placeholder="Username"
											value={username}
											required
											minLength={
												USER_RULES.USERNAME_MIN_LENGTH
											}
											maxLength={
												USER_RULES.USERNAME_MAX_LENGTH
											}
											onChange={(e) =>
												setUsername(e.target.value)
											}
										/>
									</div>
									<div className="input-box">
										<CustomInput
											type="text"
											placeholder="Vorname"
											value={firstname}
											required
											minLength={
												USER_RULES.FIRSTNAME_MIN_LENGTH
											}
											maxLength={
												USER_RULES.FIRSTNAME_MAX_LENGTH
											}
											onChange={(e) =>
												setFirstname(e.target.value)
											}
										/>
									</div>
									<div className="input-box">
										<CustomInput
											type="text"
											placeholder="Nachname"
											value={lastname}
											required
											minLength={
												USER_RULES.LASTNAME_MIN_LENGTH
											}
											maxLength={
												USER_RULES.LASTNAME_MAX_LENGTH
											}
											onChange={(e) =>
												setLastname(e.target.value)
											}
										/>
									</div>
									<div className="input-box">
										<CustomInput
											type="date"
											placeholder="Geburtsdatum"
											value={birthdate}
											required
											minLength={
												USER_RULES.BIRTHDATE_LENGTH
											}
											maxLength={
												USER_RULES.BIRTHDATE_LENGTH
											}
											onChange={(e) =>
												setBirthdate(e.target.value)
											}
										/>
									</div>

									<div className="button-container">
										<CustomButton
											text="weiter"
											customSize="small"
											onClick={() => setRegisterPage(2)}
										/>
									</div>
								</>
							)}

							{registerPage === 2 && (
								<>
									<div className="input-box">
										<CustomInput
											type="email"
											placeholder="E-Mail Adresse"
											value={mail}
											required
											minLength={
												USER_RULES.EMAIL_MIN_LENGTH
											}
											maxLength={
												USER_RULES.EMAIL_MAX_LENGTH
											}
											onChange={(e) =>
												setMail(e.target.value)
											}
										/>
									</div>
									<div className="input-box">
										<CustomInput
											type="password"
											placeholder="Passwort"
											value={password}
											required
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
									</div>
									<div className="input-box">
										<CustomInput
											type="password"
											placeholder="Passwort wiederholen"
											required
											value={passwordCheck}
											min={USER_RULES.PASSWORD_MIN_LENGTH}
											max={USER_RULES.PASSWORD_MAX_LENGTH}
											onChange={(e) =>
												setPasswordCheck(e.target.value)
											}
										/>
									</div>

									<div className="button-container">
										<CustomButton
											text="Registrieren"
											type="submit"
										/>
										<CustomButton
											text="zurück"
											customSize="small"
											onClick={() => setRegisterPage(1)}
										/>
									</div>
								</>
							)}
							<div className="login-register">
								<p>
									Schon ein Konto?{' '}
									<Link
										to="#"
										className="login-link"
										onClick={() => {
											setAuthProcessLogin(true);
											setAuthProcessRegister(false);
											setAuthProcessForgot(false);
											setRegisterPage(1);
										}}
									>
										<span>Anmelden</span>
									</Link>
								</p>
							</div>
						</form>
					)}

					{/* Reset Password */}
					{authProcessForgot && (
						<form onSubmit={handleRegister} className="active">
							<h2>Passwort vergessen?</h2>
							<div className="input-box">
								<CustomInput
									type="email"
									placeholder="E-Mail Adresse"
									required={true}
									onChange={(e) => setMail(e.target.value)}
								/>
							</div>
							<div className="button-container">
								<CustomButton text="Senden" type="submit" />
							</div>
							<div className="login-register">
								<p>
									<Link
										to="#"
										className="login-link"
										onClick={() => {
											setAuthProcessLogin(true);
											setAuthProcessRegister(false);
											setAuthProcessForgot(false);
										}}
									>
										<span>Zurück zum Login</span>
									</Link>
								</p>
							</div>
						</form>
					)}
				</div>
			</div>
		</div>
	);
}
