import { ESLint } from 'eslint';

const eslint = new ESLint({
  overrideConfig: {
    env: {
      browser: true,
    },
    plugins: ['eslint-plugin-html'],
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'no-xss': 'error',
    },
  },
  rulePaths: ['./rules'],
  useEslintrc: false,
});

export const assertXSS = async ({ fullPath, url }) => {
  let messages;
  switch (process.env.SYSTEM) {
    case 'tpjs2': {
      const { tpjs2 } = await import('./tpjs2/index.mjs');
      messages = await tpjs2(url);
      break;
    }
    case 'tt': {
      const { trusted } = await import('./trusted-types/index.mjs');
      messages = await trusted(url);
      break;
    }
    default: {
      // const before = performance.now();
      messages = (await eslint.lintFiles([fullPath]))[0].messages;
      // console.log(performance.now() - before);
      break;
    }
  }

  if (messages.length > 0) return true;
  return false;
};

export const assertSnapshotXSS = async ({ fullPath, url }) => {
  const messages = (await eslint.lintFiles([fullPath]))[0].messages;
  return messages.map(({ message, line, column, nodeType, source }) => ({
    message: message.replace(/#.+? /, ''),
    pos: [line, column],
    nodeType,
    source,
  }));
};

export const setting = {
  testConcurrent: true, // 同カテゴリ下のテストを並行実行する
  // skipSanitizedSamples: true, // sanitizedサンプルのスキップ
  disableWebServer: true, // webServerを起動しない
};
