import { TFile, Notice } from 'obsidian';
import { EditTextModal } from './modals';
import { BaseRotatableCanvas } from './base-renderer';
import type LuopanIntegratedPlugin from './main';

// ---------- 类型定义 ----------
interface HeadingNode {
    text: string;
    level: number;
    children: HeadingNode[];
    rawLine?: string;
    file?: TFile;
    line?: number;
}

interface HeadingRaw {
    level: number;
    text: string;
    line: number;
    raw: string;
    file: TFile;
}

// ---------- 构建标题树 ----------
function buildHeadingTree(headings: HeadingRaw[]): HeadingNode[] {
    const roots: HeadingNode[] = [];
    const stack: HeadingNode[] = [];
    for (const h of headings) {
        const node: HeadingNode = {
            text: h.text,
            level: h.level,
            children: [],
            rawLine: h.raw,
            file: h.file,
            line: h.line,
        };
        while (stack.length > 0 && stack[stack.length - 1].level >= h.level) {
            stack.pop();
        }
        if (stack.length === 0) {
            roots.push(node);
        } else {
            stack[stack.length - 1].children.push(node);
        }
        stack.push(node);
    }
    return roots;
}

// ---------- 旭日图渲染器 ----------
export class SunburstRenderer extends BaseRotatableCanvas {
    private roots: HeadingNode[];
    private maxDepth: number;
    private textZones: {
        x: number; y: number; depth: number; index: number; node: HeadingNode;
    }[] = [];
    private plugin: LuopanIntegratedPlugin;
    // 用于 Shift+拖拽时保存扇区信息
    private dragTarget: {
        depth: number;
        parentChildren: HeadingNode[];
        originalIndex: number;
        node: HeadingNode;
    } | null = null;

    constructor(
        container: HTMLElement,
        noteData: { noteName: string; headings: HeadingRaw[] }[],
        plugin: LuopanIntegratedPlugin,
    ) {
        super(container);
        this.plugin = plugin;
        // 为每个笔记创建虚拟根节点（深度0）
        this.roots = noteData.map(data => ({
            text: data.noteName,
            level: 0,
            children: buildHeadingTree(data.headings),
        }));
        const maxLevel = Math.max(0, ...noteData.flatMap(d => d.headings.map(h => h.level)));
        this.maxDepth = maxLevel + 1;
        this.initCanvas('sunburst-container');
        this.bindEvents();
        this.draw();
    }

    // 获取深度（根据半径）
    private getDepth(radius: number): number {
        const totalRadius = 350;
        const radiusStep = totalRadius / this.maxDepth;
        return Math.floor(radius / radiusStep);
    }

    // 命中测试
    private hitTest(angle: number, radius: number, depth: number): {
        depth: number;
        parentChildren: HeadingNode[];
        originalIndex: number;
        node: HeadingNode;
    } | null {
        if (depth < 0 || depth > this.maxDepth) return null;
        const totalRadius = 350;
        const radiusStep = totalRadius / this.maxDepth;
        const innerRadius = depth * radiusStep;
        const outerRadius = innerRadius + radiusStep;
        if (radius < innerRadius || radius > outerRadius) return null;

        const searchParent = (
            nodes: HeadingNode[],
            startAngle: number,
            endAngle: number,
            currentDepth: number
        ): { parentChildren: HeadingNode[]; startAngle: number; endAngle: number } | null => {
            if (currentDepth === depth - 1) {
                return { parentChildren: nodes, startAngle, endAngle };
            }
            const layerOffset = this.layerRotations.get(currentDepth) || 0;
            const adjustedStart = startAngle + layerOffset;
            const adjustedEnd = endAngle + layerOffset;
            const totalAngle = adjustedEnd - adjustedStart;
            const anglePerNode = totalAngle / nodes.length;
            for (let i = 0; i < nodes.length; i++) {
                const node = nodes[i];
                const childStart = adjustedStart + i * anglePerNode;
                const childEnd = childStart + anglePerNode;
                if (node.children.length > 0 && currentDepth < depth - 1) {
                    const result = searchParent(node.children, childStart, childEnd, currentDepth + 1);
                    if (result) return result;
                }
            }
            return null;
        };

        if (depth === 0) {
            const layerOffset = this.layerRotations.get(0) || 0;
            const adjustedStart = layerOffset;
            const adjustedEnd = 2 * Math.PI + layerOffset;
            const totalAngle = adjustedEnd - adjustedStart;
            const anglePerNode = totalAngle / this.roots.length;
            const localAngle = ((angle - adjustedStart) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
            const index = Math.floor(localAngle / anglePerNode);
            if (index >= 0 && index < this.roots.length) {
                return { depth: 0, parentChildren: this.roots, originalIndex: index, node: this.roots[index] };
            }
            return null;
        }

        const parentResult = searchParent(this.roots, 0, 2 * Math.PI, 0);
        if (!parentResult) return null;

        const { parentChildren, startAngle, endAngle } = parentResult;
        const layerOffset = this.layerRotations.get(depth) || 0;
        const adjustedStart = startAngle + layerOffset;
        const adjustedEnd = endAngle + layerOffset;
        const totalAngle = adjustedEnd - adjustedStart;
        const anglePerNode = totalAngle / parentChildren.length;
        const localAngle = ((angle - adjustedStart) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        const index = Math.floor(localAngle / anglePerNode);
        if (index >= 0 && index < parentChildren.length) {
            return { depth, parentChildren, originalIndex: index, node: parentChildren[index] };
        }
        return null;
    }

    // Shift+拖拽开始
    protected handleShiftDragStart(angle: number, radius: number, e: MouseEvent): boolean {
        const depth = this.getDepth(radius);
        const hit = this.hitTest(angle, radius, depth);
        if (hit && depth > 0) {
            this.rotatingDepthOrIdx = depth;
            this.dragTarget = hit;
            return true;
        }
        return false;
    }

    // Shift+拖拽移动
    protected handleShiftDragMove(angle: number, e: MouseEvent): void {
        const depth = this.rotatingDepthOrIdx;
        const currentOffset = this.layerRotations.get(depth) || 0;
        const delta = angle - this.lastMouseAngle;
        this.layerRotations.set(depth, currentOffset + delta);
        this.draw();
    }

    // Shift+拖拽结束：循环移位该层
    protected handleShiftDragEnd(): void {
        const depth = this.rotatingDepthOrIdx;
        if (this.dragTarget && this.dragTarget.parentChildren.length > 1) {
            const parentChildren = this.dragTarget.parentChildren;
            const anglePerNode = (2 * Math.PI) / parentChildren.length;
            const offset = this.layerRotations.get(depth) || 0;
            const steps = Math.round(offset / anglePerNode);
            if (steps !== 0) {
                const normalizedSteps = ((steps % parentChildren.length) + parentChildren.length) % parentChildren.length;
                const moved = parentChildren.splice(0, normalizedSteps);
                parentChildren.push(...moved);
                this.layerRotations.set(depth, offset - steps * anglePerNode);
                this.draw();
            }
        }
        this.dragTarget = null;
        this.rotatingDepthOrIdx = -1;
    }

    // 绘制
    public draw() {
        if (!this.ctx || this.roots.length === 0) return;
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.ctx.fillStyle = '#1e1e2f';
        this.ctx.fillRect(0, 0, this.width, this.height);

        const totalRadius = 350;
        const radiusStep = totalRadius / this.maxDepth;

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(this.rotation);
        this.ctx.translate(-this.centerX, -this.centerY);

        this.textZones = [];
        this.drawArc(this.roots, 0, 2 * Math.PI, 0, radiusStep);
        this.ctx.restore();
    }

    // 递归绘制弧
    private drawArc(
        nodes: HeadingNode[],
        startAngle: number,
        endAngle: number,
        depth: number,
        radiusStep: number,
    ) {
        if (nodes.length === 0) return;
        const innerRadius = depth * radiusStep;
        const outerRadius = innerRadius + radiusStep;
        const totalAngle = endAngle - startAngle;
        const layerOffset = this.layerRotations.get(depth) || 0;
        const adjustedStart = startAngle + layerOffset;
        const adjustedEnd = endAngle + layerOffset;
        const anglePerNode = totalAngle / nodes.length;

        const themeColors = this.getThemeColors();
        const style = getComputedStyle(document.body);
        const bgColor = style.getPropertyValue('--background-primary').trim() || '#1e1e2f';
        const textColor = style.getPropertyValue('--text-normal').trim() || '#ffffff';

        nodes.forEach((node, i) => {
            const a1 = adjustedStart + i * anglePerNode;
            const a2 = a1 + anglePerNode;

            // 绘制扇形
            this.ctx.beginPath();
            this.ctx.arc(this.centerX, this.centerY, outerRadius, a1, a2);
            this.ctx.arc(this.centerX, this.centerY, innerRadius, a2, a1, true);
            this.ctx.closePath();

            const colorIndex = depth % themeColors.length;
            const fillColor = themeColors[colorIndex];

            if (depth === 0) {
                this.ctx.fillStyle = fillColor;
                this.ctx.globalAlpha = 0.9;
            } else {
                this.ctx.fillStyle = fillColor;
                this.ctx.globalAlpha = 0.75;
            }

            this.ctx.fill();
            this.ctx.globalAlpha = 1.0;

            this.ctx.strokeStyle = bgColor;
            this.ctx.lineWidth = 1.5;
            this.ctx.stroke();

            if (anglePerNode > 0.05 && outerRadius - innerRadius > 12) {
                const midAngle = (a1 + a2) / 2;
                const midRadius = (innerRadius + outerRadius) / 2;
                const worldX = this.centerX + midRadius * Math.cos(midAngle);
                const worldY = this.centerY + midRadius * Math.sin(midAngle);

                const cosR = Math.cos(this.rotation);
                const sinR = Math.sin(this.rotation);
                const dx = worldX - this.centerX;
                const dy = worldY - this.centerY;
                const screenX = this.centerX + dx * cosR - dy * sinR;
                const screenY = this.centerY + dx * sinR + dy * cosR;

                this.ctx.save();
                this.ctx.translate(worldX, worldY);
                this.ctx.rotate(midAngle + Math.PI / 2);
                this.ctx.font = 'bold 12px "Microsoft YaHei", SimHei, sans-serif';
                this.ctx.fillStyle = textColor;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(node.text.substring(0, 8), 0, 0);
                this.ctx.restore();

                this.textZones.push({ x: screenX, y: screenY, depth, index: i, node });
            }

            if (node.children.length > 0) {
                this.drawArc(node.children, a1, a2, depth + 1, radiusStep);
            }
        });
    }

    // 获取主题色数组
    private getThemeColors(): string[] {
        const style = getComputedStyle(document.body);
        const accent = style.getPropertyValue('--interactive-accent').trim() || '#7f6df2';
        const textAccent = style.getPropertyValue('--text-accent').trim() || accent;
        const bg1 = style.getPropertyValue('--background-primary').trim() || '#1e1e2f';
        const bg2 = style.getPropertyValue('--background-secondary').trim() || '#252532';
        return [
            accent,
            textAccent,
            this.adjustColor(accent, 0.8),
            this.adjustColor(textAccent, 1.2),
            this.adjustColor(bg2, 1.3),
            this.adjustColor(bg1, 1.5),
        ];
    }

    private adjustColor(color: string, factor: number): string {
        const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (rgbMatch) {
            let r = Math.min(255, Math.round(parseInt(rgbMatch[1]) * factor));
            let g = Math.min(255, Math.round(parseInt(rgbMatch[2]) * factor));
            let b = Math.min(255, Math.round(parseInt(rgbMatch[3]) * factor));
            return `rgb(${r}, ${g}, ${b})`;
        }
        return color;
    }

    // 双击编辑标题
    protected async handleDblClick(e: MouseEvent): Promise<void> {
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width / rect.width;
        const sy = this.canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * sx;
        const my = (e.clientY - rect.top) * sy;

        let hit: { x: number; y: number; depth: number; index: number; node: HeadingNode } | null = null;
        let minDist = 20;
        for (const zone of this.textZones) {
            const dx = zone.x - mx, dy = zone.y - my;
            const dist = Math.hypot(dx, dy);
            if (dist < minDist) {
                minDist = dist;
                hit = zone;
            }
        }
        if (hit && hit.node.file && hit.node.line !== undefined) {
            const node = hit.node;
            const newText = await this.promptForText(node.text);
            if (newText !== null && newText !== node.text) {
                node.text = newText;
                const prefix = '#'.repeat(node.level);
                const newRaw = `${prefix} ${newText}`;
                await this.updateHeadingInFile(node.file!, node.line!, newRaw);
                node.rawLine = newRaw;
                this.draw();
            }
        }
    }

    private async updateHeadingInFile(file: TFile, line: number, newRaw: string) {
        const content = await this.plugin.app.vault.read(file);
        const lines = content.split('\n');
        if (line < 0 || line >= lines.length) {
            new Notice('行号无效，无法更新');
            return;
        }
        lines[line] = newRaw;
        const newContent = lines.join('\n');
        await this.plugin.app.vault.modify(file, newContent);
        new Notice('标题已更新');
    }

    private promptForText(current: string): Promise<string | null> {
        return new Promise((resolve) => {
            const modal = new EditTextModal(this.plugin.app, current, resolve);
            modal.open();
        });
    }
}

// 获取文件标题行（携带文件引用）
export async function getHeadingsFromFile(
    file: TFile,
    plugin: LuopanIntegratedPlugin
): Promise<HeadingRaw[]> {
    const cache = plugin.app.metadataCache.getFileCache(file);
    const lines = (await plugin.app.vault.read(file)).split('\n');
    if (!cache?.headings) return [];
    return cache.headings.map(h => ({
        level: h.level,
        text: h.heading,
        line: h.position.start.line,
        raw: lines[h.position.start.line],
        file: file,
    }));
}