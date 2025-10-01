import { getSuspiciousPaths } from './getSuspiciousPaths.mjs';

export const analyzeTarget = async (
  browser,
  browserType,
  opts,
  url,
  parameters
) => {
  // 脆弱と思われるデータフローを列挙
  const paths = await getSuspiciousPaths(browser, browserType, url, parameters);

  let possibleVulnerabilities = [];

  possibleVulnerabilities = paths;
  // 解析結果を返す
  return { possibleVulnerabilities };
};
