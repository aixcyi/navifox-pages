import { defineConfig } from 'oxlint';

// https://oxc.rs/docs/guide/usage/linter/config-file-reference.html
export default defineConfig({
    // https://oxc.rs/docs/guide/usage/linter/plugins.html#supported-plugins
    // plugins 是覆盖式声明，这里必须列出所有要启用的插件，但 eslint 的核心规则属于始终生效的基础规则集，不受该字段控制。
    plugins: ['typescript', 'unicorn', 'oxc', 'import', 'vue', 'promise'],
    categories: {
        correctness: 'error',
        suspicious: 'warn',
    },
    rules: {
        // import '@navifox/styles'、'#/style.css' 属于正常写法。
        'import/no-unassigned-import': 'off',
        // 这两条规则不会感知源数组是不是一次性的，所以没什么必要提示，日后让 AI 按语义 review 就好。
        'unicorn/no-array-sort': 'off',
        'unicorn/no-array-reverse': 'off',
        // 豁免一些有特殊意义的下划线开头的符号
        'eslint/no-underscore-dangle': ['warn', { allow: ['__APP_VERSION__'] }],
    },
    env: {
        builtin: true,
    },
});
