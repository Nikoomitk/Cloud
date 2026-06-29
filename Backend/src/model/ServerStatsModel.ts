import { Schema, model } from 'mongoose';

/**
 * Für globale Werte, wie z.B. gesamt Speicherverbrauch des Servers
 * später evtl. entfernt/ersetzt durch andere Logik
 */
export interface IServerStats {
    name: string;
    globalUsedStorageInBytes: number;
}

const serverStatsSchema = new Schema<IServerStats>({
    name: { type: String, required: true, unique: true },
    globalUsedStorageInBytes: { type: Number, default: 0 },
});

export const ServerStats = model<IServerStats>(
    'ServerStats',
    serverStatsSchema
);
