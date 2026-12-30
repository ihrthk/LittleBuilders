// ============================================
// 构建配置
// 上游没有这个文件。这里只做一件事：把塞在程序包里的大块资源拆成独立文件，
// 让站点能放到 Cloudflare 上（它要求单个文件不超过 25MB）
//
//   pnpm build          本地用：资源拆成文件，网址根路径是 /，产物在 dist/
//   pnpm run build:web  部署用：网址根路径是 /little-builders/，产物在 dist-web/
//   LB_INLINE_MEDIA=1   导出单文件离线版（Dig.html）时用：资源全部留在程序包里
// ============================================
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { defineConfig } from 'vite';

const BANKS = ['gentle', 'clips'];
const VIRTUAL_ID = 'virtual:voice-banks';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

// 网址根路径变成写缓存规则用的前缀：'/' → ''，'/little-builders/' → '/little-builders'
const headerPrefix = (base) => base.replace(/\/$/, '');

/**
 * 配音和图片的拆包插件。
 * @param keepInline true 表示资源留在程序包里（开发模式、导出单文件版），false 表示拆成文件
 */
function splitMedia(keepInline) {
  let base = '/';
  let banks = [];

  return {
    name: 'little-builders:media',

    configResolved(config) {
      base = config.base;
    },

    // 两档配音各 497 段 MP3，原本以 base64 存在 src/gentle.json 和 src/clips.json 里。
    // 这里在构建时把每一段拆成一个文件，文件名取内容指纹：内容不变文件名就不变，可以长期缓存
    buildStart() {
      banks = BANKS.map((name) => {
        const json = JSON.parse(readFileSync(new URL(`src/${name}.json`, import.meta.url), 'utf8'));
        const files = {};
        for (const [id, b64] of Object.entries(json)) {
          if (keepInline) {
            files[id] = `data:audio/mpeg;base64,${b64}`;
            continue;
          }
          const source = Buffer.from(b64, 'base64');
          const file = `voice/${createHash('sha1').update(source).digest('hex').slice(0, 12)}.mp3`;
          this.emitFile({ type: 'asset', fileName: file, source });
          files[id] = file;
        }
        return files;
      });
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },

    load(id) {
      if (id === RESOLVED_ID) return `export default ${JSON.stringify(banks)}`;
    },

    transformIndexHtml(html, ctx) {
      // 只在部署到子路径时加：告诉搜索引擎不要收录这个站
      if (ctx.server || base === '/') return html;
      return html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">');
    },

    generateBundle() {
      if (keepInline) return;
      // Cloudflare 读这个文件设置缓存时间。配音和程序包的文件名都带内容指纹，可以长期缓存
      const p = headerPrefix(base);
      this.emitFile({
        type: 'asset',
        fileName: '_headers',
        source: [`${p}/voice/*`, '  Cache-Control: public, max-age=31536000, immutable', '', `${p}/assets/*`, '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n'),
      });
    },

    writeBundle(options) {
      // 部署时文件放在 dist-web/little-builders/ 里（网址前缀要和目录层级一致），
      // 但 Cloudflare 只认整个目录最外层的 _headers，所以把它挪到上一级
      if (keepInline || base === '/') return;
      const inner = join(options.dir, '_headers');
      const outer = join(dirname(options.dir), '_headers');
      if (existsSync(inner)) renameSync(inner, outer);
      // 找不到的地址回不到首页（Cloudflare 只认整个目录最外层的首页，而首页在带前缀的子目录里），
      // 所以放一个 404 页面，内容就是游戏首页：地址打错也能进游戏，不会看到空白页
      copyFileSync(join(options.dir, 'index.html'), join(options.dir, '404.html'));
    },
  };
}

export default defineConfig(({ command }) => {
  // 开发模式不打包，没法生成文件；导出单文件版时资源必须留在包里。这两种情况都把资源留在包里
  const keepInline = process.env.LB_INLINE_MEDIA === '1' || command === 'serve';
  return {
    plugins: [splitMedia(keepInline)],
    build: {
      // 导出单文件离线版时，图片继续留在程序包里，和上游的行为一致
      assetsInlineLimit: keepInline ? Number.MAX_SAFE_INTEGER : 4096,
    },
  };
});
