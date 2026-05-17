import { LuopanData, LuopanLayer } from './types';
import { LAYER_COLORS } from './constants';
import { updateCodeBlock, serializeLuopanData } from './parser';
import { EditTextModal } from './modals';
import { Plugin, TFile, Notice } from 'obsidian';
import { BaseRotatableCanvas } from './base-renderer';

export class LuopanRenderer extends BaseRotatableCanvas {
    private data: LuopanData;
    private layers!: (LuopanLayer & { radius: number; fontSize: number; color: string })[];
    private textZones: {
        x: number; y: number; layerIdx: number; itemIdx: number; text: string; link?: string;
    }[] = [];
    private file: TFile;
    private oldSource: string;
    private plugin: Plugin;
    private onDataChange: (newData: LuopanData) => void;

    public showTopMarker: boolean;
    public showSectorDividers: boolean;

    constructor(
        container: HTMLElement,
        data: LuopanData,
        file: TFile,
        oldSource: string,
        onDataChange: (newData: LuopanData) => void,
        plugin: Plugin,
        showTopMarker: boolean,
        showSectorDividers: boolean
    ) {
        super(container);
        this.data = data;
        this.file = file;
        this.oldSource = oldSource;
        this.onDataChange = onDataChange;
        this.plugin = plugin;
        this.showTopMarker = showTopMarker;
        this.showSectorDividers = showSectorDividers;
        this.computeLayout();
        this.initCanvas('luopan-container');
        this.bindEvents();
        // 额外绑定 Ctrl+单击跳转
        this.canvas.addEventListener('click', this.onClick.bind(this));
        this.draw();
    }

    private computeLayout() {
        const base = this.data.baseRadius || 100;
        const step = this.data.radiusStep || 45;
        this.layers = this.data.layers.map((layer, idx) => {
            const radius = base + idx * step;
            const fontSize = layer.fontSize ||
                (layer.items.length > 16 ? 16 : layer.items.length > 8 ? 20 : 24);
            const color = layer.color || LAYER_COLORS[layer.name] || '#CCCCCC';
            return { ...layer, radius, fontSize, color };
        });
    }

    // 根据半径获取层索引
    private getLayerIndex(radius: number): number | null {
        for (let li = 0; li < this.layers.length; li++) {
            const inner = li === 0 ? 70 : this.layers[li - 1].radius;
            const outer = this.layers[li].radius;
            if (radius >= inner && radius <= outer) return li;
        }
        return null;
    }

    // Shift+拖拽开始
    protected handleShiftDragStart(angle: number, radius: number, e: MouseEvent): boolean {
        const li = this.getLayerIndex(radius);
        if (li !== null) {
            this.rotatingDepthOrIdx = li;
            return true;
        }
        return false;
    }

    // Shift+拖拽移动
    protected handleShiftDragMove(angle: number, e: MouseEvent): void {
        const li = this.rotatingDepthOrIdx;
        const currentOffset = this.layerRotations.get(li) || 0;
        const delta = angle - this.lastMouseAngle;
        this.layerRotations.set(li, currentOffset + delta);
        this.draw();
    }

    // Shift+拖拽结束：循环移位并保存
    protected async handleShiftDragEnd(): Promise<void> {
        const li = this.rotatingDepthOrIdx;
        const layer = this.layers[li];
        const items = layer.items;
        if (items.length > 1) {
            const anglePerItem = (2 * Math.PI) / items.length;
            const offset = this.layerRotations.get(li) || 0;
            const steps = Math.round(offset / anglePerItem);
            if (steps !== 0) {
                const normalizedSteps = ((steps % items.length) + items.length) % items.length;
                const moved = items.splice(0, normalizedSteps);
                items.push(...moved);
                this.layerRotations.set(li, offset - steps * anglePerItem);
                await updateCodeBlock(this.file, this.oldSource, this.data, this.plugin);
                this.oldSource = serializeLuopanData(this.data, this.data._format);
                this.draw();
            }
        }
        this.rotatingDepthOrIdx = -1;
    }

    // 绘制罗盘
    public draw() {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.ctx.fillStyle = '#1e1e2f';
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(this.rotation);
        this.ctx.translate(-this.centerX, -this.centerY);

        this.textZones = [];

        // 扇区分割线
        if (this.showSectorDividers) {
            for (let li = 0; li < this.layers.length; li++) {
                const layer = this.layers[li];
                const count = layer.items.length;
                if (count === 0) continue;
                const angleStep = 360 / count;
                const layerOffset = this.layerRotations.get(li) || 0;
                for (let i = 0; i < count; i++) {
                    const ang = i * angleStep + (layerOffset * 180) / Math.PI;
                    const rad = (ang * Math.PI) / 180;
                    const startRadius = layer.radius - 10;
                    const endRadius = layer.radius + 5;
                    const x1 = this.centerX + startRadius * Math.cos(rad);
                    const y1 = this.centerY + startRadius * Math.sin(rad);
                    const x2 = this.centerX + endRadius * Math.cos(rad);
                    const y2 = this.centerY + endRadius * Math.sin(rad);
                    this.ctx.beginPath();
                    this.ctx.moveTo(x1, y1);
                    this.ctx.lineTo(x2, y2);
                    this.ctx.strokeStyle = 'rgba(150, 150, 150, 0.3)';
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                }
            }
        }

        // 图层文字和刻度
        for (let li = 0; li < this.layers.length; li++) {
            const layer = this.layers[li];
            const items = layer.items;
            const count = items.length;
            if (count === 0) continue;
            const angleStep = 360 / count;
            const layerOffset = this.layerRotations.get(li) || 0;

            // 短刻度线
            for (let i = 0; i < count; i++) {
                const ang = i * angleStep + (layerOffset * 180) / Math.PI;
                const rad = (ang * Math.PI) / 180;
                const x1 = this.centerX + (layer.radius - 8) * Math.cos(rad);
                const y1 = this.centerY + (layer.radius - 8) * Math.sin(rad);
                const x2 = this.centerX + (layer.radius + 4) * Math.cos(rad);
                const y2 = this.centerY + (layer.radius + 4) * Math.sin(rad);
                this.ctx.beginPath();
                this.ctx.moveTo(x1, y1);
                this.ctx.lineTo(x2, y2);
                this.ctx.strokeStyle = '#aaa';
                this.ctx.lineWidth = 1;
                this.ctx.stroke();
            }

            // 文字
            for (let i = 0; i < count; i++) {
                let text = items[i];
                const linkMatch = text.match(/\[\[([^\]]+)\]\]/);
                let displayText = text;
                let linkTarget = null;
                if (linkMatch) {
                    displayText = linkMatch[1];
                    linkTarget = linkMatch[1];
                }
                const ang = i * angleStep + (layerOffset * 180) / Math.PI;
                const rad = (ang * Math.PI) / 180;
                const worldX = this.centerX + layer.radius * Math.cos(rad);
                const worldY = this.centerY + layer.radius * Math.sin(rad);

                // 转换为屏幕坐标（应用整体旋转）
                const cosR = Math.cos(this.rotation);
                const sinR = Math.sin(this.rotation);
                const dx = worldX - this.centerX;
                const dy = worldY - this.centerY;
                const screenX = this.centerX + dx * cosR - dy * sinR;
                const screenY = this.centerY + dx * sinR + dy * cosR;

                const rotate = (ang + 90) % 360;
                this.ctx.save();
                this.ctx.translate(worldX, worldY);
                this.ctx.rotate((rotate * Math.PI) / 180);
                this.ctx.font = `${layer.fontSize}px "Microsoft YaHei", SimHei, sans-serif`;
                this.ctx.fillStyle = layer.color;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(displayText, 0, 0);
                this.ctx.restore();

                this.textZones.push({
                    x: screenX, y: screenY, layerIdx: li, itemIdx: i,
                    text: text,
                    link: linkTarget || undefined
                });
            }
        }

        // 太极图
        this.drawTaiji(this.centerX, this.centerY, 70);
        if (this.data.centerText) {
            this.ctx.font = '28px "Microsoft YaHei", SimHei, sans-serif';
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(this.data.centerText, this.centerX, this.centerY);
        }

        this.ctx.restore();

        // 顶部参考刻线（不受旋转影响）
        if (this.showTopMarker) {
            const topY = this.centerY - (this.data.baseRadius! + this.data.radiusStep! * this.layers.length + 30);
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX, this.centerY);
            this.ctx.lineTo(this.centerX, topY);
            this.ctx.strokeStyle = '#FF8888';
            this.ctx.lineWidth = 1.5;
            this.ctx.stroke();
        }
    }

    private drawTaiji(cx: number, cy: number, r: number) {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, r, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(cx, cy - r / 2, r / 2, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(cx, cy + r / 2, r / 2, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();

        const eyeR = r / 12;
        this.ctx.beginPath();
        this.ctx.arc(cx, cy - r / 2, eyeR, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(cx, cy - r / 2, eyeR / 2, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(cx, cy + r / 2, eyeR, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(cx, cy + r / 2, eyeR / 2, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();

        this.ctx.restore();
    }

    // Ctrl+单击跳转
    private onClick(e: MouseEvent) {
        if (!e.ctrlKey && !e.metaKey) return;
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width / rect.width;
        const sy = this.canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * sx;
        const my = (e.clientY - rect.top) * sy;
        let minDist = 20;
        let hit = null;
        for (const zone of this.textZones) {
            const dist = Math.hypot(zone.x - mx, zone.y - my);
            if (dist < minDist) {
                minDist = dist;
                hit = zone;
            }
        }
        if (hit) {
            if (hit.link) {
                const linkFile = this.plugin.app.metadataCache.getFirstLinkpathDest(hit.link, this.file.path);
                if (linkFile) {
                    this.plugin.app.workspace.openLinkText(hit.link, this.file.path);
                } else {
                    new Notice(`未找到笔记: ${hit.link}`);
                }
            } else {
                this.openNoteByTitle(hit.text);
            }
            e.preventDefault();
            e.stopPropagation();
        }
    }

    private openNoteByTitle(title: string) {
        const cleanTitle = title.replace(/^\[\[|\]\]$/g, '');
        const file = this.plugin.app.metadataCache.getFirstLinkpathDest(cleanTitle, '');
        if (file) {
            this.plugin.app.workspace.openLinkText(cleanTitle, '', false);
        } else {
            new Notice(`未找到标题为“${cleanTitle}”的笔记`);
        }
    }

    // 双击编辑文字
    protected async handleDblClick(e: MouseEvent): Promise<void> {
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width / rect.width;
        const sy = this.canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * sx;
        const my = (e.clientY - rect.top) * sy;
        let minDist = 20;
        let hit = null;
        for (const zone of this.textZones) {
            const dx = zone.x - mx, dy = zone.y - my;
            const dist = Math.hypot(dx, dy);
            if (dist < minDist) {
                minDist = dist;
                hit = zone;
            }
        }
        if (hit) {
            const newText = await this.promptForText(hit.text);
            if (newText !== null && newText !== hit.text) {
                this.data.layers[hit.layerIdx].items[hit.itemIdx] = newText;
                await updateCodeBlock(this.file, this.oldSource, this.data, this.plugin);
                this.oldSource = serializeLuopanData(this.data, this.data._format);
                this.onDataChange(this.data);
                this.computeLayout();
                this.draw();
            }
        } else {
            // 兜底：检查是否有链接
            for (const zone of this.textZones) {
                if (zone.link) {
                    const dx = zone.x - mx, dy = zone.y - my;
                    if (Math.hypot(dx, dy) < 15) {
                        const linkFile = this.plugin.app.metadataCache.getFirstLinkpathDest(zone.link, this.file.path);
                        if (linkFile) {
                            this.plugin.app.workspace.openLinkText(linkFile.path, this.file.path);
                        } else {
                            new Notice(`未找到笔记: ${zone.link}`);
                        }
                        break;
                    }
                }
            }
        }
    }

    private promptForText(current: string): Promise<string | null> {
        return new Promise((resolve) => {
            const modal = new EditTextModal(this.plugin.app, current, resolve);
            modal.open();
        });
    }
}