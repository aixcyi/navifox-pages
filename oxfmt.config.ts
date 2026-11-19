import { defineConfig } from 'oxfmt';

// oxfmt 负责代码文件及 package.json 的格式化。
// https://oxc.rs/docs/guide/usage/formatter/config-file-reference.html
export default defineConfig({
    tabWidth: 4,
    endOfLine: 'lf',
    printWidth: 120,
    singleQuote: true,
    sortImports: true,
    sortTailwindcss: true,
    sortPackageJson: {
        sortScripts: true,
    },
    ignorePatterns: [
        // 以下文件由 dprint 接管：
        '**/*.code-workspace',
        '**/*.iml', // JetBrains IDE 的 XML 格式配置。oxfmt 不支持 XML。
        '**/*.json',
        '**/*.jsonc',
        '**/*.md', // oxfmt 对 Markdown 的支持不够好。
        '**/*.svg', // 受 XML 语法约束。oxfmt 只能关联到更宽松的 HTML 而不能关联到严格的 XML，干脆丢给 dprint。
        '**/*.toml',
        '**/*.xml', // oxfmt 不支持 XML。
        '**/*.yaml',
        '**/*.yml',
        '!**/package.json', // oxfmt 对其有特殊支持，所以不丢给 dprint。
    ],
});
