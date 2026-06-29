import { ServerStats } from '../../src/model/ServerStatsModel';

/**
 * Server Stats nur grob, später evtl. erntfernt/ersetzt
 */
describe('positiv cases', () => {
    describe('create server stats', () => {
        test('full body', async () => {
            const stats = new ServerStats({
                name: 'server',
            });
            await stats.save();

            const statsFound = await ServerStats.findById(stats._id).exec();
            if (!statsFound) throw new Error('note not found');

            expect(statsFound.name).toBe('server');
            expect(statsFound.globalUsedStorageInBytes).toBe(0);
        });
    });
});
