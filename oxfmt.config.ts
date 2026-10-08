import { defineConfig } from 'oxfmt';

// https://oxc.rs/docs/guide/usage/formatter/config-file-reference.html
export default defineConfig({
    tabWidth: 4,
    endOfLine: 'crlf',
    printWidth: 120,
    singleQuote: true,
    sortImports: true,
    sortTailwindcss: true,
    sortPackageJson: {
        sortScripts: true,
    },
    ignorePatterns: [
        '**/*.md', // Markdown 文件由 dprint 接管
    ],
});
