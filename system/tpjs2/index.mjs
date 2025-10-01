import { exec } from 'child_process';
import path from 'path';
const __dirname = path.dirname(new URL(import.meta.url).pathname);

// INFO: urlはhttps未対応
export const tpjs2 = (url) => {
  return new Promise((resolve, reject) => {
    exec(
      `${path.join(__dirname, './bin/tpjs2')} ${path.join(
        __dirname,
        './bin/main.js'
      )} ${url}`,
      (error, stdout, stderr) => {
        if (stderr || error) {
          return reject(stderr ?? error);
        }
        try {
          return resolve(JSON.parse(stdout));
        } catch {
          // PhantomJSのエラーメッセージ入りっぽいやつ
          // console.log(stdout);
          return resolve(
            JSON.parse(
              stdout
                .split('\n')
                .filter((v) => v)
                .at(-1)
            )
          );
        }
      }
    );
  });
};

// 直接実行用
if (process.argv[2]) {
  console.log(await tpjs2(process.argv[2]));
}
