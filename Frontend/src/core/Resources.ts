export type UserResource = {
    id?: string;
    username: string;
    firstname: string;
    lastname: string;
    mail: string;
    birthdate: string;
    password?: string;
    verified?: boolean;
    admin?: boolean;
    usedStorage?: number;
    createdAt?: Date;
    updatedAt?: Date;
};

export type LoginResource = {
    id: string;
    role: 'a' | 'u';
    exp: number;
};

export type NoteResource = {
    id?: string;
    owner: string;
    content: string;
    contentType?: string;
    fileInfo?: FileResource;
    contributors?: string[];
    createdAt?: Date;
    updatedAt?: Date;
};

export type FileResource = {
    name: string;
    filePath: string;
    fileType: string;
    fileCategory: 'image' | 'video' | 'audio' | 'other';
    downloadUrl: string;
    sizeInBytes: number;
};

export type ExpressValidationError = {
    type: string;
    value: string;
    msg: string;
    path: string;
    location: string;
};
