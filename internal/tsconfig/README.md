# @navifox/tsconfig

本仓库的 TypeScript 配置基座。所有 `tsconfig.json` 只写「自己的 include/paths」与少量例外，口径集中在这里。

## 两条分支

「包/工具」与「应用」的基线不同：前者是仓库自定的房规，后者是 Vue 官方推荐 + 应用房规。这是**有意保留**的差异，不是遗漏。

| 配置文件        | 适用对象                                                       | 基线来源                                                        | 关键内容                                                                                                                                    |
| --------------- | -------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `base.json`     | 包与工具的公共房规（其余档都继承它）                           | 仓库自定                                                        | 严格度全家桶、`moduleResolution: bundler`、`verbatimModuleSyntax`、`removeComments`/`sourceMap` 等产物相关项                                |
| `web.json`      | 会用到 DOM 的**包**（`internal/*`）                            | `base.json`                                                     | `jsx: preserve` + `jsxImportSource: vue`、`lib: ESNext + DOM`、`types: ["vite/client"]`                                                     |
| `node.json`     | 由 Node 执行的**包/工具**（`packages/vitepress`）              | `base.json`                                                     | `lib: ESNext`、`types: ["node"]`                                                                                                            |
| `library.json`  | 需要产出 `.d.ts` 的包（`internal/utils` 在用，但当前没有产物） | `base.json`                                                     | `declaration: true`、`noEmit: false`                                                                                                        |
| `app-web.json`  | Vue 应用的**浏览器侧**                                         | 与 `@vue/tsconfig/tsconfig.dom.json` 组合使用（`extends` 数组） | 应用房规：`lib: ESNext + DOM`、`types: ["vite/client", "unplugin-icons/types/vue", "@navifox/types/global"]`、`erasableSyntaxOnly` 默认开启 |
| `app-node.json` | Vue 应用的**构建配置侧**（`vite.config.ts`）                   | 仓库自定（等同 create-vue 的 node 档）                          | `lib: ESNext`、`types: ["node"]`、`moduleResolution: bundler`、`allowImportingTsExtensions`                                                 |

## 消费者怎么写

应用的浏览器侧需要组合两份配置——Vue 基座在前、应用房规在后（数组 `extends` 里**后面的覆盖前面的**）：

```jsonc
// apps/www/tsconfig.app.json
{
    "extends": ["@vue/tsconfig/tsconfig.dom.json", "@navifox/tsconfig/app-web.json"],
    "compilerOptions": { "tsBuildInfoFile": "…", "baseUrl": ".", "paths": { "#/*": ["./src/*"] } },
    "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"]
}
```

```jsonc
// apps/www/tsconfig.node.json
{
    "extends": "@navifox/tsconfig/app-node.json",
    "compilerOptions": { "tsBuildInfoFile": "…" },
    "include": ["vite.config.ts"]
}
```

VitePress 应用与 `internal/*` 只用单个 `extends` 指向对应档即可。

## 约定

- **共享档里不写 `baseUrl`**。配置里的相对路径是按「声明它的那个文件」解析的，写在共享档里会让继承者的 `baseUrl` 指向本包目录（曾经就出现过 `internal/utils` 的实际 `baseUrl` 是 `../tsconfig`）。
- **例外尽量写进共享档，个别消费者确需放宽时写在它自己的文件里并注明原因**。例如 `erasableSyntaxOnly` 现由 `app-web`、`app-node` 统一开启；若某个 app 将来确实需要语法放宽，应在自己的 tsconfig 里覆写并写清理由，而不是下沉到共享档。
- 两分支的重合选项（`strict`、`moduleResolution` 等）在两处分别声明，不互相继承；修改时注意同步。

## 待统一的候选项

这些是「包分支」与「应用分支」目前真实存在的差异，尚未决定是否统一：

| 选项                                                                     | 包分支                                   | 应用分支                                |
| ------------------------------------------------------------------------ | ---------------------------------------- | --------------------------------------- |
| `experimentalDecorators`                                                 | `true`                                   | 未设置                                  |
| `noImplicitOverride`                                                     | `true`                                   | 未设置                                  |
| `noUncheckedIndexedAccess`                                               | `true`（`base` 已开，`node` 档同样生效） | 仅 `app-web` 有（来自 `@vue/tsconfig`） |
| `noUncheckedSideEffectImports`                                           | 未设置                                   | `true`                                  |
| `allowImportingTsExtensions`                                             | 未设置                                   | `true`（`app-node`）                    |
| `removeComments` / `sourceMap` / `inlineSources` / `preserveWatchOutput` | 显式设置                                 | 未设置                                  |
| `erasableSyntaxOnly`                                                     | 未设置                                   | `true`（已全仓统一，无例外）            |
