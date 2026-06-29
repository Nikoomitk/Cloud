import { useState } from 'react';
import { useAuthContext } from '../../contexts/AuthContext';
import { CustomButton } from '../htmlElements/CustomButton';
import { StorageLimitError } from '../../core/CustomErrors';
import { uploadFiles } from '../../services/cloudService';
import { ALLOWED_MIME_TYPES, ACCEPT_FILE_TYPES } from '../../config/constants';
import { NOTE_RULES } from '../../config/validationRules';
import { env } from '../../config/configENV';
import { FileResource } from '../../core/Resources';
import '../../styles/cloudInputDialog.css';

/**
 * Dialog component for creating either text notes or uploading files.
 *
 * Features:
 *  - Two modes: "text" for simple notes, "file" for uploads
 *  - Drag-and-drop support for files
 *  - Live validation for file types and file size
 *  - Upload progress tracking
 *  - Error handling for storage limit or upload failures
 *
 * Props:
 *  - showDialog: controls dialog visibility
 *  - closeDialog: callback to close the modal
 *  - onSave: callback after successful save (text or file)
 */
export function CloudInputDialog({
    showDialog,
    closeDialog,
    onSave,
}: {
    showDialog: boolean;
    closeDialog: () => void;
    onSave: (content: string, fileRes?: FileResource) => void;
}) {
    const { loginInfo } = useAuthContext();

    // UI state
    const [mode, setMode] = useState<'text' | 'file'>('text');
    const [noteContent, setNoteContent] = useState<string>('');

    // File handling
    const [files, setFiles] = useState<File[]>([]);
    const [fileErrorMessage, setFileErrorMessage] = useState<string>('');

    // Upload tracking
    const [status, setStatus] = useState<
        'idle' | 'uploading' | 'success' | 'error'
    >('idle');
    const [uploadProgress, setUploadProgress] = useState<number>(0);

    // Drag-and-drop visual state
    const [dragActive, setDragActive] = useState<boolean>(false);

    /**
     * Validates selected files before upload.
     *
     * Checks performed:
     *  - Allowed MIME type
     *  - Max allowed upload size
     */
    const validateFiles = async (selectedFiles: FileList) => {
        const validFiles: File[] = [];

        for (const file of selectedFiles) {
            // MIME type check
            if (!ALLOWED_MIME_TYPES.includes(file.type)) {
                alert(`Nur ${ACCEPT_FILE_TYPES.join(', ')} erlaubt!`);
                return;
            }

            // Per-file max size check
            if (file.size > env.STORAGE_UNITS_PER_UPLOAD * 1024 * 1024) {
                alert(
                    `${file.name} überschreitet zulässige ${env.STORAGE_UNITS_PER_UPLOAD} MB!`
                );
                return;
            }

            validFiles.push(file);
        }

        if (validFiles.length > 0) {
            setFiles(validFiles);
            setStatus('idle');
        }
    };

    /** Drag-over handler to activate highlight state. */
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragActive(true);
    };

    /** Deactivates drag highlight once cursor leaves drop area. */
    const handleDragLeave = () => {
        setDragActive(false);
    };

    /** Processes dropped files. */
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragActive(false);

        const droppedFiles = e.dataTransfer.files;
        if (!droppedFiles) return;

        validateFiles(droppedFiles);
    };

    /** Handles file selection via input element. */
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = e.target.files;
        if (!selectedFiles || selectedFiles.length === 0) return;

        validateFiles(selectedFiles);
    };

    /** Removes a previously selected file. */
    const handleFileRemove = async (filename: string) => {
        setFiles((prevFiles) =>
            prevFiles.filter((file) => file.name !== filename)
        );
    };

    /**
     * Uploads selected files to the server using cloudService.uploadFiles().
     *
     * - Tracks progress
     * - Shows success/error states
     * - Calls onSave() for each uploaded file so a note is created
     */
    const handleFileUpload = async () => {
        if (files.length === 0) return;

        setStatus('uploading');
        setUploadProgress(0);

        try {
            const uploadedFiles = await uploadFiles(files);
            const fileArray = Array.isArray(uploadedFiles)
                ? uploadedFiles
                : [uploadedFiles];
            fileArray.forEach((file) => {
                onSave(file.name, file);
            });
            setStatus('success');
            setFiles([]);
            setUploadProgress(100);
        } catch (err) {
            setFileErrorMessage(
                `Upload fehlgeschlagen. Bitte erneut versuchen.`
            );

            if (err instanceof StorageLimitError) {
                setFileErrorMessage(err.message);
            }

            setStatus('error');
            setUploadProgress(0);
        }
    };

    if (!loginInfo || !showDialog) return null;

    return (
        <div className="modal-overlay note-input">
            <div className="modal-box note-input">
                <button
                    className="modal-close note-input"
                    onClick={closeDialog}
                >
                    ×
                </button>

                <div className="dialog-header note-input">
                    <button
                        className={`note-tab ${
                            mode === 'text' ? 'active' : ''
                        }`}
                        onClick={() => setMode('text')}
                    >
                        Text
                    </button>
                    <button
                        className={`note-tab ${
                            mode === 'file' ? 'active' : ''
                        }`}
                        onClick={() => setMode('file')}
                    >
                        Datei
                    </button>
                </div>

                <div className="dialog-body note-input">
                    {mode === 'text' ? (
                        // Text Container
                        <form
                            className="note-text-container"
                            onSubmit={(e) => {
                                e.preventDefault();
                                onSave(noteContent);
                                closeDialog();
                            }}
                        >
                            <textarea
                                value={noteContent}
                                className="note-textarea"
                                placeholder="Schreibe deine Notiz..."
                                required
                                autoFocus
                                minLength={NOTE_RULES.CONTENT_MIN_LENGTH}
                                maxLength={NOTE_RULES.CONTENT_MAX_LENGTH}
                                onChange={(e) => setNoteContent(e.target.value)}
                            />

                            <CustomButton text="Speichern" type="submit" />
                        </form>
                    ) : (
                        // File Container
                        <form className="note-file-container">
                            <div
                                className={`drop-zone ${
                                    dragActive ? 'active' : ''
                                }`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="48px"
                                    viewBox="0 -960 960 960"
                                    width="48px"
                                    fill="#ffffff"
                                >
                                    <path d="M260-160q-91 0-155.5-63T40-377q0-78 47-139t123-78q25-92 100-149t170-57q117 0 198.5 81.5T760-520q69 8 114.5 59.5T920-340q0 75-52.5 127.5T740-160H520q-33 0-56.5-23.5T440-240v-206l-64 62-56-56 160-160 160 160-56 56-64-62v206h220q42 0 71-29t29-71q0-42-29-71t-71-29h-60v-80q0-83-58.5-141.5T480-720q-83 0-141.5 58.5T280-520h-20q-58 0-99 41t-41 99q0 58 41 99t99 41h100v80H260Zm220-280Z" />
                                </svg>

                                <p>
                                    Ziehe eine Datei hierher oder{' '}
                                    <label htmlFor="fileUpload">
                                        wähle eine Datei aus
                                    </label>
                                </p>

                                <input
                                    id="fileUpload"
                                    type="file"
                                    multiple
                                    accept={ACCEPT_FILE_TYPES.join(',')}
                                    onChange={handleFileChange}
                                    hidden
                                />
                            </div>

                            {files.length > 0 && (
                                <div className="file-info">
                                    <ul className="file-info-list">
                                        {files.map((file) => (
                                            <li key={file.name}>
                                                📄 <strong>{file.name}</strong>{' '}
                                                —{' '}
                                                {(file.size / 1024).toFixed(2)}{' '}
                                                KB
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleFileRemove(
                                                            file.name
                                                        )
                                                    }
                                                >
                                                    ×
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {files.length > 0 && status === 'idle' && (
                                <CustomButton
                                    text="Hochladen"
                                    onClick={handleFileUpload}
                                />
                            )}

                            {files.length > 0 && status === 'uploading' && (
                                <div className="progress-bar">
                                    <p>Upload läuft: {uploadProgress}%</p>
                                    <progress
                                        value={uploadProgress}
                                        max="100"
                                    ></progress>
                                </div>
                            )}

                            {status === 'success' && (
                                <p className="success">
                                    erfolgreich hochgeladen!
                                </p>
                            )}

                            {files.length > 0 && status === 'error' && (
                                <p className="error">{fileErrorMessage}</p>
                            )}
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
