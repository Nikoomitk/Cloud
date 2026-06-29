export const EXTENSION_TO_MIME: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.jpeg': 'image/jpeg',
    '.mpeg': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.pdf': 'application/pdf',
};

export const ACCEPT_FILE_TYPES = Object.keys(EXTENSION_TO_MIME);
export const ALLOWED_MIME_TYPES = Object.values(EXTENSION_TO_MIME);
