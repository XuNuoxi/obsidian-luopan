import { LuopanData, DEFAULT_DATA } from './types';
import { Plugin, TFile } from 'obsidian';

// 简单格式解析
export function parseSimpleFormat(source: string): LuopanData | null {
    const lines = source.split(/\r?\n/);
    const layers = [];
    const regex = /^\s*([\p{L}\p{N}]+)\s*:\s*\[(.*)\]\s*$/u;
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed === '') continue;
        const match = trimmed.match(regex);
        if (!match) continue;
        const name = match[1];
        const itemsStr = match[2];
        const items = itemsStr.split(',').map(s => s.trim()).filter(s => s !== '');
        if (items.length > 0) {
            layers.push({ name, items });
        }
    }
    if (layers.length === 0) return null;
    return { ...DEFAULT_DATA, layers, _format: 'simple' };
}

// JSON格式解析
export function parseJSONFormat(source: string): LuopanData | null {
    try {
        const data = JSON.parse(source.trim());
        if (!data.layers || !Array.isArray(data.layers)) return null;
        return { ...DEFAULT_DATA, ...data, _format: 'json' };
    } catch {
        return null;
    }
}

// 自动判断格式解析
export function parseLuopanCode(source: string): LuopanData | null {
    const trimmed = source.trim();
    if (trimmed.startsWith('{')) {
        return parseJSONFormat(trimmed);
    } else {
        return parseSimpleFormat(trimmed);
    }
}

// 序列化（输出简单或JSON格式）
export function serializeLuopanData(data: LuopanData, format: 'simple' | 'json' = data._format || 'json'): string {
    if (format === 'simple') {
        const lines = data.layers.map(layer => {
            const itemsStr = layer.items.join(', ');
            return `${layer.name}: [${itemsStr}]`;
        });
        return lines.join('\n');
    } else {
        const output = {
            layers: data.layers,
            centerText: data.centerText,
            baseRadius: data.baseRadius,
            radiusStep: data.radiusStep
        };
        return JSON.stringify(output, null, 2);
    }
}

// 更新笔记中的代码块内容
export async function updateCodeBlock(file: TFile, oldSource: string, newData: LuopanData, plugin: Plugin) {
    const format = newData._format || 'json';
    const newSource = serializeLuopanData(newData, format);
    const content = await plugin.app.vault.read(file);
    const updated = content.replace(`\`\`\`luopan\n${oldSource}\n\`\`\``, `\`\`\`luopan\n${newSource}\n\`\`\``);
    if (updated !== content) {
        await plugin.app.vault.modify(file, updated);
    }
}

// 检查是否为罗盘笔记（通过frontmatter）
export function isLuopanNote(file: TFile, plugin: Plugin): boolean {
    const cache = plugin.app.metadataCache.getFileCache(file);
    const fm = cache?.frontmatter;
    if (!fm) return false;
    return fm['type'] === 'luopan' || fm['格式'] === 'luopan';
}

// 从frontmatter解析罗盘数据
export function extractFromFrontmatter(frontmatter: any): LuopanData | null {
    const layerNames = ["两仪", "四象", "五行", "八卦", "天干", "地支", "节气", "六十四卦"];
    const layers = [];
    for (const name of layerNames) {
        const items = frontmatter[name];
        if (Array.isArray(items) && items.length > 0) {
            layers.push({ name, items: items.map(String) });
        }
    }
    if (layers.length === 0) return null;
    return { ...DEFAULT_DATA, layers, _format: 'simple' };
}