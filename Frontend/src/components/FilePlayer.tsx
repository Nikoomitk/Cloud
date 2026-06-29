import { useEffect, useRef } from 'react';
import { env } from '../config/configENV';
import { NoteResource } from '../core/Resources';
import '../styles/filePlayer.css';

/**
 * FilePlayer
 * ----------
 * A modal component used to display and play various file types attached
 * to a note. Supported media types:
 *  - Images
 *  - Videos (streamed from backend)
 *  - Audio (streamed from backend)
 *  - Unsupported files (fallback message)
 *
 * When the component is closed, all active media streams are properly stopped
 * and cleaned up to avoid memory leaks or continued audio playback.
 */
export function FilePlayer({
    note,
    showDialog,
    closeDialog,
}: {
    note: NoteResource;
    showDialog: boolean;
    closeDialog: () => void;
}) {
    // Reference to the HTML <video> or <audio> element
    const contentPlayerRef = useRef<HTMLMediaElement | null>(null);

    /**
     * Cleanup effect — runs when component unmounts or when modal closes.
     *
     * Ensures that video/audio streaming does not continue in the background:
     *  - pause playback
     *  - remove the media source
     *  - reload element to reset internal state
     */
    useEffect(() => {
        const currentPlayer = contentPlayerRef.current;

        return () => {
            if (currentPlayer instanceof HTMLMediaElement) {
                currentPlayer.pause();
                currentPlayer.removeAttribute('src');
                currentPlayer.load();
            }
        };
    }, []);

    if (!note || !note.fileInfo || !showDialog) return null;

    return (
        <div className="modal-overlay file-player">
            <button className="modal-close file-player" onClick={closeDialog}>
                ×
            </button>

            {/* file infos ? size, etc. */}
            {/* <div className="page-title file-player">
                <h3>{note.content}</h3>
            </div> */}

            <div className="modal-box file-player">
                {/* other */}
                {note.fileInfo.fileCategory === 'other' && (
                    <p>Nicht unterstützte Datei</p>
                )}

                {/* Image / Application */}
                {note.fileInfo.fileCategory === 'image' && (
                    <img
                        className="file-player-media"
                        src={note.fileInfo.downloadUrl}
                        alt={note.fileInfo.name}
                    />
                )}

                {/* Video */}
                {note.fileInfo.fileCategory === 'video' && (
                    <video
                        className="file-player-media"
                        ref={
                            contentPlayerRef as React.RefObject<HTMLVideoElement>
                        }
                        controls
                        preload="metadata"
                        controlsList="nodownload"
                    >
                        <source
                            src={`${env.API_SERVER_URL}/file/stream/${note.id}`}
                            type="video/mp4"
                        />
                        Dein Browser unterstützt das Videoelement nicht.
                    </video>
                )}

                {/* Audio */}
                {note.fileInfo.fileCategory === 'audio' && (
                    <audio
                        ref={
                            contentPlayerRef as React.RefObject<HTMLAudioElement>
                        }
                        controls
                        preload="metadata"
                        controlsList="nodownload"
                    >
                        <source
                            src={`${env.API_SERVER_URL}/file/stream/${note.id}`}
                            type="audio/mpeg"
                        />
                        Dein Browser unterstützt das Audioelement nicht.
                    </audio>
                )}
            </div>
        </div>
    );
}
