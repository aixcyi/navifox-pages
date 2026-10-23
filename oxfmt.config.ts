import { defineConfig } from 'oxfmt';

// oxfmt 是本项目的主格式化器。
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
    overrides: [
        {
            // 墙裂建议使用 2 空格缩进来避免出现：
            // repos:
            //     - repo: https://github.com/astral-sh/uv-pre-commit
            //       rev: 0.12.24
            //       hooks:
            //           - id: uv-export
            //             args: ['--output-file', 'requirements.txt', '--quiet', '--no-hashes']
            files: ['**/*.yaml', '**/*.yml'],
            options: {
                tabWidth: 2,
            },
        },
    ],
    ignorePatterns: [
        // *.code-workspace 已经原生支持，无须关联。
        // pnpm-lock.yaml 已在内部排除。
        // 以下文件由 dprint 接管：
        '**/*.iml', // JetBrains IDE 的 XML 格式配置。oxfmt 不支持 XML。
        '**/*.md', // oxfmt 对 Markdown 的支持不够好。
        '**/*.svg', // 受 XML 语法约束。oxfmt 只能关联到更宽松的 HTML 而不能关联到严格的 XML，干脆丢给 dprint。
        '**/*.xml', // oxfmt 不支持 XML。
    ],
});
