import {
    Plugin,
    TFile,
    Notice,
    MarkdownRenderChild
} from 'obsidian';
import { LuopanSettings, DEFAULT_SETTINGS } from './types';
import { parseLuopanCode, extractFromFrontmatter } from './parser';
import { LuopanRenderer } from './renderer';
import { LuopanSettingTab } from './settings';
import { SunburstRenderer, getHeadingsFromFile } from './sunburst';

export default class LuopanIntegratedPlugin extends Plugin {
    settings!: LuopanSettings;
    private activeRenderers: Set<LuopanRenderer> = new Set();

    async onload() {
        await this.loadSettings();
        this.addSettingTab(new LuopanSettingTab(this.app, this));

        // 统一处理 luopan 代码块：支持普通罗盘和 sunburst 模式
        this.registerMarkdownCodeBlockProcessor('luopan', async (source, el, ctx) => {
            const lines = source.trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
            if (lines.length === 0) {
                el.createEl('div', { text: '空代码块' });
                return;
            }

            const firstLine = lines[0].toLowerCase();

            // 触发词支持 sun 或 sunburst
            if (firstLine === 'sun' || firstLine === 'sunburst') {
                const noteLinks: string[] = [];
                for (let i = 1; i < lines.length; i++) {
                    const match = lines[i].match(/^\[\[(.+)\]\]$/);
                    if (match) noteLinks.push(match[1]);
                }
                if (noteLinks.length === 0) {
                    const abstractFile = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
                    if (abstractFile instanceof TFile) noteLinks.push(abstractFile.basename);
                }

                const allHeadings: { noteName: string; headings: Awaited<ReturnType<typeof getHeadingsFromFile>> }[] = [];
                for (const link of noteLinks) {
                    const file = this.app.metadataCache.getFirstLinkpathDest(link, ctx.sourcePath);
                    if (file instanceof TFile) {
                        const headings = await getHeadingsFromFile(file, this);
                        allHeadings.push({ noteName: file.basename, headings });
                    } else {
                        new Notice(`未找到笔记: ${link}`);
                    }
                }

                if (allHeadings.length === 0) {
                    el.createEl('div', { text: '没有有效的笔记' });
                    return;
                }

                const renderer = new SunburstRenderer(el, allHeadings, this);
                const child = new MarkdownRenderChild(el);
                child.onunload = () => renderer.destroy();
                ctx.addChild(child);
                return;
            }

            // --- 普通罗盘模式 ---
            const data = parseLuopanCode(source);
            if (!data) {
                el.createEl('div', { text: '无效的罗盘数据格式' });
                return;
            }
            const file = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
            if (!(file instanceof TFile)) return;

            const renderer = new LuopanRenderer(
                el, data, file, source,
                () => { },
                this,
                this.settings.showTopMarker,
                this.settings.showSectorDividers
            );
            this.activeRenderers.add(renderer);

            const child = new MarkdownRenderChild(el);
            child.onunload = () => {
                renderer.destroy();
                this.activeRenderers.delete(renderer);
            };
            ctx.addChild(child);
        });

        // 内联罗盘链接 [[笔记名|罗盘]]
        this.registerMarkdownPostProcessor(async (el, ctx) => {
            const links = el.querySelectorAll('a.internal-link');
            Array.from(links).forEach(link => {
                if (link.textContent !== '罗盘') return;
                const targetPath = link.getAttribute('data-href') || link.getAttribute('href');
                if (!targetPath) return;
                const targetFile = this.app.metadataCache.getFirstLinkpathDest(targetPath, ctx.sourcePath);
                if (!targetFile) return;
                const cache = this.app.metadataCache.getFileCache(targetFile);
                const frontmatter = cache?.frontmatter;
                if (!frontmatter) return;
                const data = extractFromFrontmatter(frontmatter);
                if (!data) return;
                const container = document.createElement('div');
                new LuopanRenderer(
                    container, data, targetFile, '',
                    () => { },
                    this,
                    this.settings.showTopMarker,
                    this.settings.showSectorDividers
                );
                link.parentNode?.replaceChild(container, link);
            });
        });
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }

    refreshAllRenderers() {
        this.activeRenderers.forEach(renderer => {
            renderer.showTopMarker = this.settings.showTopMarker;
            renderer.showSectorDividers = this.settings.showSectorDividers;
            renderer.draw();
        });
    }

    onunload() {
        this.activeRenderers.forEach(r => r.destroy());
        this.activeRenderers.clear();
    }
}