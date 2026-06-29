import mime from 'mime-types';
import { v4 } from 'uuid';
import { Note } from '../model/NoteModel';
import { User } from '../model/UserModel';
import { ServerStats } from '../model/ServerStatsModel';
import { clientStorage, adminStorage } from '../services/FirebaseService';
import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject,
} from 'firebase/storage';
import {
    UserNotFoundError,
    NoteNotFoundError,
    StorageLimitError,
    FileUploadError,
    UploadLimitError,
} from '../core/CustomErrors';
import { env } from '../config/configENV';
import { FileResource } from '../core/Resources';

/**
 * Converts megabytes to bytes.
 * Used for comparing file sizes with storage limits.
 */
function mbToBytes(mb: number): number {
    return Number(mb) * 1024 * 1024;
}

/**
 * Checks if the upload is allowed based on:
 * - Maximum file size
 * - User storage limit
 * - Global server storage limit
 */
function checkStorageLimits(
    filesize: number,
    userUsedStorage: number,
    serverUsedStorage: number
) {
    const maxFile = mbToBytes(env.AVAILABLE_STORAGE_UNITS_PER_UPLOAD);
    const maxUser = mbToBytes(env.AVAILABLE_STORAGE_UNITS_PER_USER);
    const maxGlobal = mbToBytes(env.AVAILABLE_STORAGE_UNITS_GLOBAL);

    if (filesize > maxFile)
        throw new UploadLimitError('file upload size exceeded');
    if (userUsedStorage > maxUser)
        throw new StorageLimitError('not enough user storage available');
    if (serverUsedStorage > maxGlobal)
        throw new StorageLimitError('not enough server storage available');
}

/**
 * Updates user and server storage usage in the database.
 * This is called after uploading or deleting a file.
 */
async function updateDB(
    userId: string,
    userUsedStorage: number,
    filesize: number
) {
    // Update user's storage usage
    await User.updateOne(
        { _id: userId },
        {
            usedStorage: userUsedStorage,
        }
    ).exec();

    // Update global storage usage
    await ServerStats.updateOne(
        { name: env.SERVER_STATS_ID },
        {
            $inc: {
                globalUsedStorageInBytes: filesize,
            },
        },
        { upsert: true }
    ).exec();
}

/**
 * Uploads a file to Firebase Storage and stores metadata in the note.
 * Handles:
 * - File size validation
 * - User & server storage accounting
 * - Firebase upload
 * - Generating access URL
 */
export async function uploadFile(
    file: Express.Multer.File,
    userId: string | undefined
): Promise<FileResource> {
    // Create a unique file path per user using UUID + original name
    const filePath = `${env.FIREBASE_FOLDER}/${userId}/${v4()}###${
        file.originalname
    }`;
    const fileRef = ref(clientStorage, filePath);
    const filesize = file.size;

    if (!userId) {
        throw new UserNotFoundError(`User id not provided.`);
    }

    const user = await User.findById(userId).exec();
    if (!user) {
        throw new UserNotFoundError(`invalid user.`);
    }
    const userUsedStorage = user.usedStorage! + filesize;

    // Fetch server storage usage
    const serverStats = await ServerStats.findOne({
        name: env.SERVER_STATS_ID,
    }).exec();
    if (!serverStats) {
        throw new Error(`no server stats found.`);
    }
    const serverUsedStorage = serverStats.globalUsedStorageInBytes + filesize;

    // Validate all storage limits
    checkStorageLimits(filesize, userUsedStorage, serverUsedStorage);

    // Determine file category based on mimetype
    let fileCategory: 'image' | 'video' | 'audio' | 'other' = 'other';
    if (file.mimetype.startsWith('image/')) {
        fileCategory = 'image';
    } else if (file.mimetype.startsWith('video/')) {
        fileCategory = 'video';
    } else if (file.mimetype.startsWith('audio/')) {
        fileCategory = 'audio';
    }

    // Upload file to Firebase Storage
    let downloadURL = '';
    try {
        await uploadBytes(fileRef, file.buffer);
        downloadURL = await getDownloadURL(fileRef);
    } catch (err) {
        throw new FileUploadError('file could not be uploaded to storage');
    }

    // Update user and global storage counters
    await updateDB(user.id, userUsedStorage, filesize);

    // Returned file metadata object
    return {
        name: file.originalname,
        filePath: filePath,
        fileType: file.mimetype,
        fileCategory: fileCategory,
        downloadUrl: downloadURL,
        sizeInBytes: file.size,
    };
}

/**
 * Deletes a file belonging to a note.
 * Steps:
 * - Validate note + user
 * - Restore storage usage
 * - Delete from Firebase
 */
export async function deleteFile(
    noteId: string,
    userId: string | undefined
): Promise<void> {
    if (!noteId || !userId) {
        throw new NoteNotFoundError('no Note ID given, cannot delete file');
    }

    const note = await Note.findById(noteId).exec();
    if (!note || !note.fileInfo) {
        throw new NoteNotFoundError('invalid note');
    }

    const user = await User.findById(userId).exec();
    if (!user) {
        throw new UserNotFoundError('invalid user');
    }

    // Calculate new user storage (cannot go below 0)
    const remainingUserStorage = Math.max(
        user.usedStorage! - note.fileInfo.sizeInBytes,
        0
    );

    // Update database storage usage (negative value decreases storage)
    await updateDB(user.id, remainingUserStorage, -note.fileInfo.sizeInBytes);

    // Delete the file from Firebase Storage
    try {
        const fileRef = ref(clientStorage, note.fileInfo!.filePath);
        await deleteObject(fileRef);
    } catch (err) {
        throw new FileUploadError('file deletion failed');
    }
}

/**
 * Streams a video file stored in Firebase Storage.
 * Supports range requests for efficient video playback.
 */
export async function streamVideoFile(
    noteId: string | undefined,
    range: string | undefined
): Promise<{ statusCode: number; head: {}; file: NodeJS.ReadableStream }> {
    const note = await Note.findById(noteId).exec();
    if (!note || !note.fileInfo) {
        throw new NoteNotFoundError(`invalid note`);
    }

    const filePath = note.fileInfo.filePath;
    const bucket = adminStorage.bucket();
    const file = bucket.file(filePath);

    // Get metadata such as file size
    const [metadata] = await file.getMetadata();
    const fileSize = parseInt(String(metadata.size), 10);
    const mimeType = mime.lookup(filePath) || 'application/octet-stream';

    // Range request (partial content)
    if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunkSize = end - start + 1;

        // Validate range
        if (start >= fileSize || start < 0 || end >= fileSize || start > end) {
            throw new Error('Invalid Range');
        }

        // Create a streamed chunk
        const stream = file.createReadStream({ start, end });

        const head = {
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunkSize,
            'Content-Type': mimeType,
        };

        return { statusCode: 206, head: head, file: stream };
    }

    // No range - stream full file
    const stream = file.createReadStream();
    const head = {
        'Content-Length': fileSize,
        'Content-Type': mimeType,
    };

    return { statusCode: 200, head: head, file: stream };
}
