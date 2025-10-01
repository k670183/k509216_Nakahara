const { build } = require('esbuild');

build({
  entryPoints: ['./src/no-xss.ts'],
  bundle: true,
  minify: true,
  outdir: './rules',
  format: 'cjs',
});
