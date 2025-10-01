import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    // threads: false,
    testTimeout: 10000,
    resolveSnapshotPath: (testPath, snapExtension) => {
      return path.join(
        path.dirname(testPath),
        '../__snapshots__',
        path.basename(testPath) + snapExtension
      );
    },
  },
});
