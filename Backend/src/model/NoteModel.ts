import { Schema, model, Model, Types } from 'mongoose';
import { FileResource } from '../core/Resources';

export interface INote {
    owner: Types.ObjectId;
    content: string;
    contentType?: string;
    fileInfo?: FileResource;
    contributors?: String[];
    createdAt: Date;
    updatedAt: Date;
}

// Schema for file-related metadata stored inside a note
const fileInfoSchema = new Schema<FileResource>({
    name: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, required: true },
    fileCategory: {
        type: String,
        enum: ['image', 'video', 'audio', 'other'],
        default: 'image',
    },
    downloadUrl: { type: String, required: true },
    sizeInBytes: { type: Number, required: true },
});

// Main Note schema
const noteSchema = new Schema<INote>(
    {
        owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        content: { type: String, trim: true, required: true },
        // Indicates whether the note contains plain text or file data
        contentType: {
            type: String,
            enum: ['text', 'file'],
            default: 'text',
        },
        // Optional file information (if the note represents a file)
        fileInfo: { type: fileInfoSchema },
        contributors: {
            type: [{ type: String }],
            default: [],
        },
    },
    { timestamps: { createdAt: true, updatedAt: true } }
);

/**
 * Pre-save middleware:
 * Ensures that note content is always stored without unnecessary whitespace.
 */
noteSchema.pre('save', function () {
    if (this.isModified('content')) {
        this.content = this.content;
    }
});

/**
 * Pre-updateOne middleware:
 * This keeps formatting consistent between save() and updateOne().
 */
noteSchema.pre('updateOne', async function () {
    const updates = this.getUpdate();
    if (updates && 'content' in updates) {
        updates.content = updates.content;
    }
});

export const Note = model<INote>('Note', noteSchema);
