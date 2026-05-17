import esbuild from 'esbuild';
import process from 'process';

const prod = process.argv[2] === 'production';

const ctx = await esbuild.context({
    entryPoints: ['src/main.ts'],   // ← 修改入口路径
    bundle: true,
    outfile: 'main.js',
    external: ['obsidian'],
    format: 'cjs',
    target: 'es2018',
    logLevel: 'info',
    sourcemap: prod ? false : 'inline',
    treeShaking: true,
});

if (prod) {
    await ctx.rebuild();
    await ctx.dispose();
} else {
    await ctx.watch();
    console.log('👀 正在监听文件变化，自动构建中...');
}