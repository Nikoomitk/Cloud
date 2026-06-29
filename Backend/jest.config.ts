export default {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/*.test.ts'],
    testPathIgnorePatterns: ['<rootDir>/dist/', '<rootDir>/node_modules/'],
    collectCoverage: true,
    collectCoverageFrom: [
        'src/model/**/*.ts',
        'src/services/**/*.ts',
        'src/routes/**/*.ts',
        'src/middleware/**/*.ts',
    ],
    // Ignore Files
    coveragePathIgnorePatterns: ['FirebaseService.ts'],

    // start mongo memory server
    globalSetup: '<rootDir>/tests/config/globalSetup.ts',
    // stop mongo memory server
    globalTeardown: '<rootDir>/tests/config/globalTeardown.ts',
    // connect/disconnect before/after all tests of a suite, clear database before each test
    setupFilesAfterEnv: ['<rootDir>/tests/config/setupFile.ts'],
};
