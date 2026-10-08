/**
 * 当前 APP 的版本号。
 *
 * 用法是在 `vite.config.ts` 中定义：
 *
 * ```ts
 * import { defineConfig } from 'vite';
 *
 * defineConfig({
 *     define: {
 *         __APP_VERSION__: `"value"`,
 *     },
 * });
 * ```
 */
declare const __APP_VERSION__: string;
