import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

/** 仓库内的 workspace 目录，与 pnpm-workspace.yaml 保持一致。 */
const WORKSPACE_DIRS = ['apps', 'internal', 'packages'];

/** 这些严格度选项一旦写进配置就必须为 true，防止某个包悄悄放宽。 */
const MUST_BE_TRUE = [
    'strict',
    'noImplicitAny',
    'noImplicitThis',
    'noUncheckedIndexedAccess',
    'noUnusedLocals',
    'noUnusedParameters',
    'noFallthroughCasesInSwitch',
    'noUncheckedSideEffectImports',
    'noImplicitOverride',
    'verbatimModuleSyntax',
    'isolatedModules',
    'erasableSyntaxOnly',
];

const rootDir = process.cwd();
const problems = [];

/**
 * 去掉 JSONC 的注释与尾逗号，便于用 JSON.parse 解析 tsconfig。
 * @param {string} text - JSONC 文本
 * @returns {string} 等价的 JSON 文本
 */
function stripJsonc(text) {
    let result = '';
    let index = 0;
    let inString = false;

    while (index < text.length) {
        const char = text[index];

        if (inString) {
            result += char;
            if (char === '\\') {
                result += text[index + 1] ?? '';
                index += 2;
                continue;
            }
            if (char === '"') {
                inString = false;
            }
            index += 1;
            continue;
        }

        if (char === '"') {
            inString = true;
            result += char;
            index += 1;
            continue;
        }

        if (char === '/' && text[index + 1] === '/') {
            while (index < text.length && text[index] !== '\n') {
                index += 1;
            }
            continue;
        }

        if (char === '/' && text[index + 1] === '*') {
            index += 2;
            while (index < text.length && !(text[index] === '*' && text[index + 1] === '/')) {
                index += 1;
            }
            index += 2;
            continue;
        }

        result += char;
        index += 1;
    }

    return result.replace(/,(\s*[}\]])/g, '$1');
}

/**
 * 把 tsconfig 的 types 项换算成 package.json 里应有的依赖名。
 * @param {string} spec - types 数组中的一项
 * @returns {string} 依赖包名
 */
function typesToDependency(spec) {
    if (spec === 'node') {
        return '@types/node';
    }
    if (spec.startsWith('@')) {
        return spec.split('/').slice(0, 2).join('/');
    }
    return spec.split('/')[0];
}

/**
 * 判断包是否声明了某个依赖。
 * @param {object} pkg - package.json 内容
 * @param {string} name - 依赖名
 * @returns {boolean} 是否已声明
 */
function hasDependency(pkg, name) {
    return ['dependencies', 'devDependencies', 'peerDependencies'].some(
        (field) => pkg[field] && Object.hasOwn(pkg[field], name),
    );
}

/**
 * 记录一个问题。
 * @param {string} file - 出问题的文件
 * @param {string} message - 问题描述
 */
function report(file, message) {
    problems.push({ file, message });
}

/**
 * 收集根包与各 workspace 包。
 * @returns {Promise<{ dir: string, json: object }[]>} 包列表
 */
async function collectPackages() {
    const packages = [{ dir: rootDir, json: JSON.parse(await readFile(join(rootDir, 'package.json'), 'utf8')) }];

    for (const workspaceDir of WORKSPACE_DIRS) {
        let entries;
        try {
            entries = await readdir(join(rootDir, workspaceDir), { withFileTypes: true });
        } catch {
            continue;
        }

        for (const entry of entries) {
            if (!entry.isDirectory()) {
                continue;
            }

            const dir = join(rootDir, workspaceDir, entry.name);
            try {
                await stat(join(dir, 'package.json'));
            } catch {
                continue;
            }

            packages.push({ dir, json: JSON.parse(await readFile(join(dir, 'package.json'), 'utf8')) });
        }
    }

    return packages;
}

const packages = await collectPackages();
let tsconfigCount = 0;

for (const pkg of packages) {
    const label = relative(rootDir, pkg.dir) || '.';

    if (!pkg.json.scripts?.typecheck) {
        report(`${label}/package.json`, '缺少 typecheck 脚本，这个包不会被检查。');
    }

    const configFiles = (await readdir(pkg.dir)).filter((name) => /^tsconfig.*\.json$/.test(name));

    for (const configFile of configFiles) {
        tsconfigCount += 1;
        const configName = `${label}/${configFile}`;
        let config;

        try {
            config = JSON.parse(stripJsonc(await readFile(join(pkg.dir, configFile), 'utf8')));
        } catch (error) {
            report(configName, `无法解析：${error.message}`);
            continue;
        }

        const options = config.compilerOptions ?? {};

        for (const key of MUST_BE_TRUE) {
            if (Object.hasOwn(options, key) && options[key] !== true) {
                report(configName, `约定要求 ${key} 为 true，实际为 ${JSON.stringify(options[key])}。`);
            }
        }

        for (const spec of options.types ?? []) {
            const dependency = typesToDependency(spec);
            if (!hasDependency(pkg.json, dependency)) {
                report(configName, `types 中的 "${spec}" 需要依赖 "${dependency}" 声明在 package.json 里。`);
            }
        }
    }
}

if (problems.length === 0) {
    console.log(`检查 ${packages.length} 个包的 ${tsconfigCount} 份 tsconfig：全部通过。`);
} else {
    console.error(`检查 ${packages.length} 个包的 ${tsconfigCount} 份 tsconfig，发现 ${problems.length} 个问题：`);
    for (const problem of problems) {
        console.error(`  · ${problem.file}`);
        console.error(`    ${problem.message}`);
    }
    process.exit(1);
}
