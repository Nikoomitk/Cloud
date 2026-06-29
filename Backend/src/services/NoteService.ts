import { Note } from '../model/NoteModel';
import { User } from '../model/UserModel';
import {
    NoteNotFoundError,
    UserNotFoundError,
    AuthorizationError,
} from '../core/CustomErrors';
import { NoteResource } from '../core/Resources';

/**
 * Creates a new note document.
 * The returned object is a clean NoteResource, not a Mongoose document.
 */
export async function createNote(
    noteResource: NoteResource
): Promise<NoteResource> {
    const note = await Note.create({
        owner: noteResource.owner,
        content: noteResource.content,
        contentType: noteResource.contentType,
        fileInfo: noteResource.fileInfo,
        contributors: noteResource.contributors,
    });

    return {
        id: note._id.toString(),
        owner: note.owner.toString(),
        content: note.content,
        contentType: note.contentType,
        fileInfo: note.fileInfo,
        contributors: note.contributors?.map((c) => c.toString()),
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
    };
}

/**
 * Returns all notes that belong to the user or where the user is listed as a contributor.
 */
export async function getAllNotes(
    id: string | undefined
): Promise<NoteResource[]> {
    if (!id) {
        throw new UserNotFoundError('No id given, cannot get notes.');
    }

    const user = await User.findById(id).exec();
    if (!user) {
        throw new UserNotFoundError('invalid user id');
    }

    // Query returns notes where user is either owner or contributor
    const notes = await Note.find({
        $or: [{ owner: id }, { contributors: user.username }],
    }).exec();

    if (!notes || notes.length === 0) {
        return [];
    }

    return notes.map((note) => ({
        id: note._id.toString(),
        owner: note.owner.toString(),
        content: note.content,
        contentType: note.contentType,
        fileInfo: note.fileInfo,
        contributors: note.contributors?.map((c) => c.toString()),
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
    }));
}

/**
 * Updates a note.
 * Only the owner of the note is allowed to modify it.
 * Contributors are validated to ensure they reference existing users.
 */
export async function updateNote(
    noteResource: NoteResource,
    userId: string | undefined
): Promise<NoteResource> {
    if (!noteResource.id) throw new NoteNotFoundError('Note id missing');
    if (!userId) throw new UserNotFoundError('User id missing');

    const note = await Note.findById(noteResource.id).exec();
    if (!note) {
        throw new NoteNotFoundError('Note not found, cannot update');
    }

    // Authorization check: only the owner may update the note
    if (note.owner.toString() !== userId) {
        throw new AuthorizationError();
    }

    // Update content
    if (noteResource.content !== undefined) note.content = noteResource.content;
    if (noteResource.contributors !== undefined) {
        let invalidUsers: String[] = [];

        // Validate contributor usernames
        const contributorResults = await Promise.all(
            noteResource.contributors.map(async (username) => {
                const userFound = await User.findOne({ username }).exec();
                if (!userFound) {
                    invalidUsers.push(username);
                    return null;
                }

                return username;
            })
        );

        // Only store valid contributor usernames
        note.contributors = contributorResults.filter((c) => c !== null);
    }

    const changedNote = await note.save();

    return {
        id: changedNote._id.toString(),
        owner: changedNote.owner.toString(),
        content: changedNote.content,
        contentType: changedNote.contentType,
        fileInfo: changedNote.fileInfo,
        contributors: changedNote.contributors?.map((c) => c.toString()),
        createdAt: changedNote.createdAt,
        updatedAt: changedNote.updatedAt,
    };
}

/**
 * Deletes a note.
 * Only the owner is allowed to delete the note.
 */
export async function deleteNote(
    noteId: string,
    userId: string | undefined
): Promise<void> {
    if (!noteId) throw new NoteNotFoundError('Note id missing');
    if (!userId) throw new UserNotFoundError('User id missing');

    const note = await Note.findById(noteId).exec();
    if (!note) {
        throw new NoteNotFoundError(
            `No Note with id ${noteId} found, cannot delete`
        );
    }

    // Authorization check to ensure only owner can delete
    if (note.owner.toString() !== userId) {
        throw new AuthorizationError();
    }

    await Note.deleteOne({ _id: noteId }).exec();
}
