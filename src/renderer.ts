// src/renderer.ts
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

    private hoveredSector: { layerIdx: number; itemIdx: number } | null = null;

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
        this.canvas.addEventListener('mousemove', this.onMouseMoveHover.bind(this));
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

    private getLayerIndex(radius: number): number | null {
        for (let li = 0; li < this.layers.length; li++) {
            const inner = li === 0 ? 70 : this.layers[li - 1].radius;
            const outer = this.layers[li].radius;
            if (radius >= inner && radius <= outer) return li;
        }
        return null;
    }

    protected handleShiftDragStart(angle: number, radius: number, e: MouseEvent): boolean {
        const li = this.getLayerIndex(radius);
        if (li !== null) {
            this.rotatingDepthOrIdx = li;
            return true;
        }
        return false;
    }

    protected handleShiftDragMove(angle: number, e: MouseEvent): void {
        const li = this.rotatingDepthOrIdx;
        const currentOffset = this.layerRotations.get(li) || 0;
        const delta = angle - this.lastMouseAngle;
        this.layerRotations.set(li, currentOffset + delta);
        this.draw();
    }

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

    public draw() {
        if (!this.ctx) return;
        // ---- 读取全局视觉设置 ----
        const settings = this.plugin.settings;
        const opacity = settings.sectorOpacity;
        const globalTextColor = settings.textColor || undefined;
        const customFill = settings.customSectorColor || undefined;

        this.ctx.clearRect(0, 0, this.width, this.height);
        this.ctx.fillStyle = '#1e1e2f';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // ---- 第一阶段：在旋转坐标系内绘制扇区 ----
        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(this.rotation);
        this.ctx.translate(-this.centerX, -this.centerY);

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
                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.stroke();
                }
            }
        }

        // 绘制扇区
        for (let li = 0; li < this.layers.length; li++) {
            const layer = this.layers[li];
            const items = layer.items;
            const count = items.length;
            if (count === 0) continue;
            const angleStep = 360 / count;
            const layerOffset = this.layerRotations.get(li) || 0;

            for (let i = 0; i < count; i++) {
                const startAngle = i * angleStep + (layerOffset * 180) / Math.PI;
                const endAngle = startAngle + angleStep;
                const innerRadius = li === 0 ? 70 : this.layers[li - 1].radius;
                const outerRadius = layer.radius;

                this.ctx.beginPath();
                this.ctx.moveTo(this.centerX + innerRadius * Math.cos(startAngle * Math.PI / 180),
                    this.centerY + innerRadius * Math.sin(startAngle * Math.PI / 180));
                this.ctx.arc(this.centerX, this.centerY, outerRadius, startAngle * Math.PI / 180, endAngle * Math.PI / 180);
                this.ctx.arc(this.centerX, this.centerY, innerRadius, endAngle * Math.PI / 180, startAngle * Math.PI / 180, true);
                this.ctx.closePath();

                const isHovered = this.hoveredSector?.layerIdx === li && this.hoveredSector?.itemIdx === i;
                if (isHovered) {
                    // 悬停高亮依然使用亮化颜色，不受自定义颜色影响
                    this.ctx.fillStyle = this.lightenColor(layer.color, 30);
                    this.ctx.strokeStyle = '#ffffff';
                    this.ctx.lineWidth = 2.5;
                } else {
                    // 应用自定义颜色或图层颜色
                    this.ctx.fillStyle = customFill || layer.color;
                    this.ctx.strokeStyle = '#ffffff33';
                    this.ctx.lineWidth = 1.5;
                }
                this.ctx.globalAlpha = opacity;  // 使用设置的不透明度
                this.ctx.fill();
                this.ctx.globalAlpha = 1.0;
                this.ctx.stroke();
            }
        }

        this.drawTaiji(this.centerX, this.centerY, 70);
        this.ctx.restore();

        // ---- 第二阶段：在屏幕坐标绘制文字（扇区中心） ----
        this.textZones = [];
        for (let li = 0; li < this.layers.length; li++) {
            const layer = this.layers[li];
            const items = layer.items;
            const count = items.length;
            if (count === 0) continue;
            const angleStep = 360 / count;
            const layerOffset = this.layerRotations.get(li) || 0;

            for (let i = 0; i < count; i++) {
                let text = items[i];
                const linkMatch = text.match(/\[\[([^\]]+)\]\]/);
                let displayText = text;
                let linkTarget = null;
                if (linkMatch) {
                    displayText = linkMatch[1];
                    linkTarget = linkMatch[1];
                }

                const startAng = i * angleStep + (layerOffset * 180) / Math.PI;
                const midAngle = startAng + angleStep / 2;          // 扇区中心角
                const rad = midAngle * Math.PI / 180;

                const innerRadius = li === 0 ? 70 : this.layers[li - 1].radius;
                const outerRadius = layer.radius;
                const midRadius = (innerRadius + outerRadius) / 2;  // 径向中间位置

                const worldX = this.centerX + midRadius * Math.cos(rad);
                const worldY = this.centerY + midRadius * Math.sin(rad);

                const cosR = Math.cos(this.rotation);
                const sinR = Math.sin(this.rotation);
                const dx = worldX - this.centerX;
                const dy = worldY - this.centerY;
                const screenX = this.centerX + dx * cosR - dy * sinR;
                const screenY = this.centerY + dx * sinR + dy * cosR;

                const screenAngle = midAngle + (this.rotation * 180) / Math.PI + 90;

                this.ctx.save();
                this.ctx.translate(screenX, screenY);
                this.ctx.rotate((screenAngle * Math.PI) / 180);
                this.ctx.font = `bold ${layer.fontSize}px "Segoe UI", "Microsoft YaHei", sans-serif`;
                // 文字颜色：优先使用全局设置，否则回退到图层颜色
                this.ctx.fillStyle = globalTextColor || layer.color;
                this.ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
                this.ctx.shadowBlur = 2;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(displayText, 0, 0);
                this.ctx.shadowColor = 'transparent';
                this.ctx.restore();

                this.textZones.push({
                    x: screenX, y: screenY, layerIdx: li, itemIdx: i,
                    text: text, link: linkTarget || undefined
                });
            }
        }

        // 中心文字
        if (this.data.centerText) {
            this.ctx.font = 'bold 28px "Segoe UI", "Microsoft YaHei", sans-serif';
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
            this.ctx.shadowBlur = 3;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(this.data.centerText, this.centerX, this.centerY);
            this.ctx.shadowColor = 'transparent';
        }

        // 顶部参考刻线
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
        // 太极图绘制保持不变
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

    private lightenColor(color: string, percent: number): string {
        if (color.startsWith('#')) {
            let hex = color.slice(1);
            if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
            const num = parseInt(hex, 16);
            let r = (num >> 16) + percent;
            let g = ((num >> 8) & 0x00FF) + percent;
            let b = (num & 0x0000FF) + percent;
            r = Math.min(255, Math.max(0, r));
            g = Math.min(255, Math.max(0, g));
            b = Math.min(255, Math.max(0, b));
            return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
        }
        return color;
    }

    private onMouseMoveHover(e: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width / rect.width;
        const sy = this.canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * sx;
        const my = (e.clientY - rect.top) * sy;

        const rawAngle = Math.atan2(my - this.centerY, mx - this.centerX);
        const radius = Math.hypot(mx - this.centerX, my - this.centerY);
        const li = this.getLayerIndex(radius);
        if (li === null) {
            this.hoveredSector = null;
            this.draw();
            return;
        }

        const layer = this.layers[li];
        const count = layer.items.length;
        if (count === 0) {
            this.hoveredSector = null;
            this.draw();
            return;
        }

        let effectiveAngle = rawAngle - this.rotation;
        const layerOffsetRad = this.layerRotations.get(li) || 0;
        effectiveAngle -= layerOffsetRad;
        effectiveAngle = ((effectiveAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

        const angleStep = (2 * Math.PI) / count;
        const idx = Math.floor(effectiveAngle / angleStep);

        if (idx >= 0 && idx < count) {
            if (!this.hoveredSector || this.hoveredSector.layerIdx !== li || this.hoveredSector.itemIdx !== idx) {
                this.hoveredSector = { layerIdx: li, itemIdx: idx };
                this.draw();
            }
        } else {
            if (this.hoveredSector) {
                this.hoveredSector = null;
                this.draw();
            }
        }
    }

    private onClick(e: MouseEvent) {
        if (!e.ctrlKey && !e.metaKey) return;
        if (this.hoveredSector) {
            const zone = this.textZones.find(z => z.layerIdx === this.hoveredSector!.layerIdx && z.itemIdx === this.hoveredSector!.itemIdx);
            if (zone) {
                if (zone.link) {
                    const linkFile = this.plugin.app.metadataCache.getFirstLinkpathDest(zone.link, this.file.path);
                    if (linkFile) {
                        this.plugin.app.workspace.openLinkText(zone.link, this.file.path);
                    } else {
                        new Notice(`未找到笔记: ${zone.link}`);
                    }
                } else {
                    this.openNoteByTitle(zone.text);
                }
                e.preventDefault();
                e.stopPropagation();
            }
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

    public destroy() {
        super.destroy();
        this.canvas.removeEventListener('mousemove', this.onMouseMoveHover);
    }
}