import playwright from 'playwright';
import { analyzeTarget } from './analyzeTarget.mjs';

const BROWSERS = ['chromium'];
// メイン処理
export const trusted = async (url) => {
  const opts = {};

  opts.timeout = '10000';
  opts.cookie = 'badValue';
  opts.localstorage = 'badValue';
  opts.sessionstorage = 'badValue';
  opts.getparameter = 'badValue';

  // ブラウザやペイロードに関する各種オプション
  opts.timeout = parseInt(opts.timeout, 10);
  const parameters = {
    cookieKey: opts.cookie.split(','),
    localStorageKey: opts.localstorage.split(','),
    sessionStorageKey: opts.sessionstorage.split(','),
    getParameter: opts.getparameter.split(','),
  };

  // 各ブラウザの立ち上げ
  let browsers = {};
  for (const browserType of BROWSERS) {
    browsers[browserType] = await playwright[browserType].launch({
      headless: true,
      args: ['--no-sandbox'],
    });
  }

  // 与えられたURLそれぞれに解析
  const returnResult = [];
  for (const browserType of BROWSERS) {
    const { possibleVulnerabilities } = await analyzeTarget(
      browsers[browserType],
      browserType,
      opts,
      url,
      parameters
    );
    if (possibleVulnerabilities.length !== 0) {
      returnResult.push(possibleVulnerabilities);
    }
  }
  // 各ブラウザを終了させる
  for (const browserType of BROWSERS) {
    await browsers[browserType].close();
  }
  return returnResult;
};

// 直接実行用
if (process.argv[2]) {
  console.log(await trusted(process.argv[2]));
}
