import { Schema, model, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/configENV';

export interface IUser {
    username: string;
    firstname: string;
    lastname: string;
    mail: string;
    birthdate: string;
    password: string;
    verified?: boolean;
    admin?: boolean;
    usedStorage?: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUserMethods {
    // Instance method used for password comparison
    isCorrectPassword(candidatePassword: string): Promise<boolean>;
}

type UserModel = Model<IUser, {}, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
    {
        username: { type: String, required: true, unique: true },
        firstname: { type: String, required: true },
        lastname: { type: String, required: true },
        mail: { type: String, required: true, unique: true },
        birthdate: { type: String, required: true },
        password: { type: String, required: true },
        verified: { type: Boolean, default: false },
        admin: { type: Boolean, default: false },
        usedStorage: { type: Number, default: 0 }, // in Bytes
    },
    { timestamps: { createdAt: true, updatedAt: true } }
);

/**
 * Pre-save middleware:
 * - Hashes password if it has been modified
 * - Normalizes username and mail to lowercase
 */
userSchema.pre('save', async function () {
    // Hash password only if changed
    if (this.isModified('password')) {
        const salt = Number(env.PASSWORD_SALT);
        const hashedPassword = await bcrypt.hash(this.password.trim(), salt);
        this.password = hashedPassword;
    }

    // Clean and normalize username
    if (this.isModified('username')) {
        this.username = this.username.trim().toLowerCase();
    }

    // Clean and normalize email
    if (this.isModified('mail')) {
        this.mail = this.mail.trim().toLowerCase();
    }
});

/**
 * Pre-updateOne middleware:
 * Ensures that updates involving password, username, or mail
 * are normalized and properly hashed before saving.
 */
userSchema.pre('updateOne', async function () {
    const updates = this.getUpdate();
    if (!updates) return;

    // Hash updated password
    if ('password' in updates) {
        const salt = Number(env.PASSWORD_SALT);
        const hashedPassword = await bcrypt.hash(updates.password.trim(), salt);
        updates.password = hashedPassword;
    }

    // Normalize updated username
    if ('username' in updates) {
        updates.username = String(updates.username).trim().toLowerCase();
    }

    // Normalize updated email
    if ('mail' in updates) {
        updates.mail = String(updates.mail).trim().toLowerCase();
    }
});

/**
 * Instance method:
 * Compares a plain text password with the stored hashed password.
 */
userSchema.method(
    'isCorrectPassword',
    async function (candidatePassword: string): Promise<boolean> {
        // Basic safety check to avoid comparing unhashed passwords
        if (!this.password || !candidatePassword || this.password.length < 50) {
            throw new Error('Password not hashed.');
        }

        return await bcrypt.compare(candidatePassword, this.password);
    }
);

export const User = model<IUser, UserModel>('User', userSchema);
