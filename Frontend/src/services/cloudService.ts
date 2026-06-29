import { fetchWithErrorHandling } from './fetchWithErrorHandling';
import { FileResource, NoteResource } from '../core/Resources';
import { env } from '../config/configENV';

/**
 * ---------------------------------
 * Notes API Requests
 * ---------------------------------
 * Helper functions for communicating with the /note endpoints.
 * All requests automatically include credentials (JWT cookie)
 * and use `fetchWithErrorHandling` for unified error handling.
 */

/**
 * Fetches all notes for the current authenticated user.
 * The backend returns:
 *  - notes owned by the user
 *  - notes where the user is listed as a contributor
 */
export async function fetchNotes(): Promise<NoteResource[]> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/note`,
        {
            method: 'GET',
            credentials: 'include',
        }
    );
    return await response.json();
}

/**
 * Creates a new note.
 * The note may contain text content or metadata for a file note.
 */
export async function createNote(
    note: Partial<NoteResource>
): Promise<NoteResource> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/note`,
        {
            method: 'POST',
            credentials: 'include',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(note),
        }
    );
    return await response.json();
}

/**
 * Updates an existing note.
 * Only the note owner is allowed to perform updates.
 */
export async function updateNote(
    note: Partial<NoteResource>
): Promise<NoteResource> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/note/${note.id}`,
        {
            method: 'PUT',
            credentials: 'include',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(note),
        }
    );
    return await response.json();
}

/**
 * Deletes a note by ID.
 * Only the note owner can delete it.
 */
export async function deleteNote(id: string): Promise<void> {
    await fetchWithErrorHandling(`${env.API_SERVER_URL}/note/${id}`, {
        method: 'DELETE',
        credentials: 'include',
    });
}

/**
 * ---------------------------------
 * File API Requests
 * ---------------------------------
 * Helper functions for handling file uploads and deletions.
 * File uploads are handled using FormData because they may contain
 * binary data (images, videos, documents, etc.).
 */

/**
 * Uploads one or multiple files.
 * The backend automatically:
 *  - validates MIME types
 *  - assigns storage limits
 *  - uploads to Firebase Storage
 *  - returns an array of FileResource objects
 */
export async function uploadFiles(inputFiles: File[]): Promise<FileResource[]> {
    const formData = new FormData();
    const fileArray = Array.isArray(inputFiles) ? inputFiles : [inputFiles];
    fileArray.forEach((file) => {
        formData.append('files', file);
    });

    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/file`,
        {
            method: 'POST',
            body: formData,
            credentials: 'include',
        }
    );

    return await response.json();
}

/**
 * Deletes a file associated with a note.
 * The backend:
 *  - ensures the user owns the note
 *  - removes the file from Firebase Storage
 *  - updates user + server storage usage
 */
export async function deleteFile(id: string): Promise<void> {
    await fetchWithErrorHandling(`${env.API_SERVER_URL}/file/${id}`, {
        method: 'DELETE',
        credentials: 'include',
    });
}
