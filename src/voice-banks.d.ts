// 由 vite.config.js 的 splitMedia 插件在构建时提供的模块：两档配音，每档是「声音编号 → 文件路径」
declare module 'virtual:voice-banks' {
 const banks: Record<string, string>[]
 export default banks
}
