import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthContext } from '../contexts/AuthContext';
import { CloudInputDialog } from '../components/dialogs/CloudInputDialog';
import { FilePlayer } from '../components/FilePlayer';
import {
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    deleteFile,
} from '../services/cloudService';
import { NOTE_RULES } from '../config/validationRules';
import { FileResource, NoteResource } from '../core/Resources';
import '../styles/cloud.css';

/**
 * Cloud Page
 * ------------------------------------
 * The main interface of the application.
 * Users can:
 *   - view their notes (text or file notes)
 *   - create new notes
 *   - edit existing notes
 *   - delete notes
 *   - upload files and preview/download them
 *
 * Notes belong to one user, but contributors are supported in the backend.
 * Files are stored in Firebase Storage, metadata in MongoDB.
 */
export function Cloud() {
    const { loginInfo } = useAuthContext();
    const navigate = useNavigate();

    // All loaded notes from the server
    const [notes, setNotes] = useState<NoteResource[]>([]);

    // UI state for dialogs
    const [selectedNote, setSelectedNote] = useState<NoteResource | null>(null);
    const [showInputDialog, setShowInputDialog] = useState(false);
    const [showFilePlayer, setShowFilePlayer] = useState(false);

    // State for editing a note
    const [inputContent, setInputContent] = useState<string>('');
    const [editModeFor, setEditModeFor] = useState<string | null | undefined>(
        null
    );
    const [openOptionsFor, setOpenOptionsFor] = useState<
        string | null | undefined
    >(null);

    // Sorting notes
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [currentSortMethod, setCurrentSortMethod] = useState<
        'newest' | 'oldest'
    >('newest');

    /**
     * Fetch fresh notes from the backend.
     *
     * Used when:
     *  - Cache is empty
     *  - User explicitly clicks the "reload" button
     *
     * Cache synchronization happens automatically in the notes-useEffect above.
     */
    const loadNotes = async () => {
        try {
            const loadedNotes: NoteResource[] = await fetchNotes();
            setNotes(loadedNotes);
        } catch (err) {
            console.log(err);
            // TODO: filter app-error
        }
    };

    /**
     * Creates a new text or file note.
     * Files are already uploaded before this call.
     */
    const handleAddNote = async (content: string, fileRes?: FileResource) => {
        if (!content || content.trim().length === 0) return;
        if (!loginInfo) return;

        try {
            const createdNote = await createNote({
                owner: loginInfo.id,
                content,
                contentType: fileRes ? 'file' : 'text',
                fileInfo: fileRes,
            });

            setNotes((prev) => [...prev, createdNote]);
        } catch (err) {
            console.log(err);
            // TODO: filter app-error
        }
    };

    /**
     * Updates a note’s text content.
     * If the edited text is empty, the note is deleted.
     */
    const handleEditNote = async (currentNote: NoteResource) => {
        // return if no changes
        if (inputContent === currentNote.content) return;

        // delete note if content cleared
        if (inputContent.trim().length === 0) {
            handleDeleteNote(currentNote);
            setEditModeFor(null);
            setInputContent('');
            return;
        }

        try {
            const updatedNote = await updateNote({
                id: currentNote.id,
                content: inputContent,
            });

            if (updatedNote) {
                setNotes((prev) =>
                    prev.map((note) =>
                        note.id === updatedNote.id ? updatedNote : note
                    )
                );
                setEditModeFor(null);
                setInputContent('');
            }
        } catch (err) {
            console.log(err);
            // TODO: filter app-error
        }
    };

    /**
     * Deletes a note and its associated file (if any).
     */
    const handleDeleteNote = async (currentNote: NoteResource) => {
        try {
            // remove file
            if (currentNote.contentType === 'file' && currentNote.fileInfo) {
                await deleteFile(currentNote.id!);
            }

            // remove note
            await deleteNote(currentNote.id!);

            setNotes((prevNotes) =>
                prevNotes.filter((note) => note.id !== currentNote.id)
            );
        } catch (err) {
            console.log(err);
            // TODO: filter app-error
        }
    };

    /**
     * Triggers a browser-side file download.
     */
    const downloadFile = async (url: string, filename: string) => {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        console.log(a.download, filename, a.href);
        a.setAttribute('download', filename);
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    /**
     * Sorting logic derived with useMemo
     * Ensures sorting does not re-run unnecessarily.
     */
    const sortedNotes = useMemo(() => {
        const sorted = [...notes];
        switch (currentSortMethod) {
            case 'newest':
                return sorted.sort(
                    (a, b) =>
                        new Date(b.createdAt!).getTime() -
                        new Date(a.createdAt!).getTime()
                );
            case 'oldest':
                return sorted.sort(
                    (a, b) =>
                        new Date(a.createdAt!).getTime() -
                        new Date(b.createdAt!).getTime()
                );
            default:
                return sorted;
        }
    }, [notes, currentSortMethod]);

    /**
     * Closes the note options menu when clicking outside.
     */
    useEffect(() => {
        function handleClickOutsideOptions() {
            setOpenOptionsFor(null);
        }

        if (openOptionsFor) {
            document.addEventListener('click', handleClickOutsideOptions);
        }

        return () => {
            document.removeEventListener('click', handleClickOutsideOptions);
        };
    }, [openOptionsFor]);

    /**
     * Persist the current notes list in localStorage whenever it changes.
     *
     * This ensures:
     *  - Instant page load the next time the Cloud page is opened
     *  - No unnecessary API requests to fetchNotes()
     *
     * Notes:
     *  - We only write to cache when notes.length > 0
     *  - Cache is fully cleared on logout (handled in AuthContext)
     */
    useEffect(() => {
        if (notes.length > 0) {
            localStorage.setItem('notes', JSON.stringify(notes));
        }
    }, [notes]);

    /**
     * Runs on mount and when loginInfo becomes available.
     *
     * Responsibilities:
     *   1. Redirect unauthorized users back to the login screen
     *   2. Load notes instantly from cache if available
     *   3. Fallback to server request (loadNotes) when cache is empty
     *
     * This prevents redundant fetchNotes() calls and makes navigation fast.
     */
    useEffect(() => {
        if (!loginInfo) {
            navigate('/');
            return;
        }

        const cache = localStorage.getItem('notes');
        if (cache) {
            setNotes(JSON.parse(cache));
            return;
        }

        loadNotes();
    }, [loginInfo]);

    if (!loginInfo) return null;

    return (
        <main className="cloud">
            <div className="page-title">
                <h1>Cloud</h1>
            </div>

            <div className="container-box">
                {/* Toolbar */}
                <div className="interaction-container">
                    <div className="group1">
                        <button
                            onClick={() => setShowInputDialog(true)}
                            title="hinzufügen"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="48px"
                                viewBox="0 -960 960 960"
                                width="48px"
                                fill="#5f6368"
                            >
                                <path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
                            </svg>
                        </button>

                        <button onClick={loadNotes} title="neu laden">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="48px"
                                viewBox="0 -960 960 960"
                                width="48px"
                                fill="#5f6368"
                            >
                                <path d="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z" />
                            </svg>
                        </button>
                    </div>

                    <div className="group2">
                        <button
                            onClick={() => setShowSortMenu(!showSortMenu)}
                            title="sortieren nach"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="48px"
                                viewBox="0 -960 960 960"
                                width="48px"
                                fill="#5f6368"
                            >
                                <path d="M120-240v-80h240v80H120Zm0-200v-80h480v80H120Zm0-200v-80h720v80H120Z" />
                            </svg>
                        </button>

                        {showSortMenu && (
                            <div className="dropdown-menu sort">
                                <button
                                    onClick={() => {
                                        setCurrentSortMethod('newest');
                                        setShowSortMenu(false);
                                    }}
                                >
                                    Neuste
                                </button>
                                <button
                                    onClick={() => {
                                        setCurrentSortMethod('oldest');
                                        setShowSortMenu(false);
                                    }}
                                >
                                    Älteste
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <ul className="note-list">
                    {sortedNotes.length > 0 &&
                        sortedNotes.map((note) => (
                            <li
                                key={note.id}
                                className={
                                    openOptionsFor === note.id
                                        ? 'note-item active'
                                        : 'note-item'
                                }
                            >
                                {/* Note content */}
                                {editModeFor === note.id ? (
                                    <div className="note-edit-container">
                                        <textarea
                                            id={note.id}
                                            value={inputContent}
                                            className="note-content edit-mode"
                                            placeholder="Eintrag löschen?"
                                            autoFocus
                                            minLength={
                                                NOTE_RULES.CONTENT_MIN_LENGTH
                                            }
                                            maxLength={
                                                NOTE_RULES.CONTENT_MAX_LENGTH
                                            }
                                            onChange={(e) => {
                                                setInputContent(e.target.value);
                                                e.target.style.height = 'auto';
                                                e.target.style.height = `${e.target.scrollHeight}px`;
                                            }}
                                        />

                                        <div className="note-edit-buttons">
                                            <button
                                                className="edit-save-btn"
                                                onClick={() =>
                                                    handleEditNote(note)
                                                }
                                            >
                                                Speichern
                                            </button>
                                            <button
                                                className="edit-cancel-btn"
                                                onClick={() => {
                                                    setEditModeFor(null);
                                                    setInputContent('');
                                                }}
                                            >
                                                Abbrechen
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <span
                                        className={
                                            note.fileInfo
                                                ? 'note-content file'
                                                : 'note-content'
                                        }
                                        title={note.content}
                                        onClick={
                                            note.fileInfo
                                                ? () => {
                                                      setSelectedNote(note);
                                                      setShowFilePlayer(true);
                                                  }
                                                : undefined
                                        }
                                    >
                                        {note.fileInfo && `📄 `}
                                        {note.content}
                                    </span>
                                )}

                                {/* Option Button */}
                                {editModeFor !== note.id && (
                                    <button
                                        className={
                                            openOptionsFor === note.id
                                                ? 'note-options-btn active'
                                                : 'note-options-btn'
                                        }
                                        title="Optionen"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenOptionsFor(
                                                openOptionsFor === note.id
                                                    ? null
                                                    : note.id
                                            );
                                        }}
                                    >
                                        ⋮
                                    </button>
                                )}

                                {/* Option Menu */}
                                {openOptionsFor === note.id && (
                                    <div
                                        className="dropdown-menu note-options"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {note.fileInfo && (
                                            <button
                                                onClick={() => {
                                                    downloadFile(
                                                        note.fileInfo!
                                                            .downloadUrl,
                                                        note.fileInfo!.name
                                                    );
                                                    setOpenOptionsFor(null);
                                                }}
                                            >
                                                Download
                                            </button>
                                        )}
                                        <button>Teilen</button>
                                        <button
                                            onClick={() => {
                                                setInputContent(note.content);
                                                setEditModeFor(note.id);
                                                setOpenOptionsFor(null);
                                            }}
                                        >
                                            Bearbeiten
                                        </button>
                                        <button
                                            onClick={() => {
                                                handleDeleteNote(note);
                                                setOpenOptionsFor(null);
                                            }}
                                        >
                                            Löschen
                                        </button>
                                    </div>
                                )}
                            </li>
                        ))}

                    {/* empty list */}
                    {sortedNotes.length === 0 && (
                        <span className="empty-list">
                            noch nichts hinzugefügt.
                        </span>
                    )}
                </ul>
            </div>

            {showInputDialog && (
                <CloudInputDialog
                    showDialog={showInputDialog}
                    closeDialog={() => setShowInputDialog(false)}
                    onSave={handleAddNote}
                />
            )}

            {showFilePlayer && selectedNote && (
                <FilePlayer
                    note={selectedNote}
                    showDialog={showFilePlayer}
                    closeDialog={() => {
                        setShowFilePlayer(false);
                        setSelectedNote(null);
                    }}
                />
            )}
        </main>
    );
}
