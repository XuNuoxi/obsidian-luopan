import { Notice } from 'obsidian';

export abstract class BaseRotatableCanvas {
    protected canvas!: HTMLCanvasElement;
    protected ctx!: CanvasRenderingContext2D;
    protected container: HTMLElement;
    protected width = 800;
    protected height = 800;
    protected centerX = 400;
    protected centerY = 400;

    // 整体旋转
    protected rotation = 0;

    // 拖拽状态
    protected isDragging = false;
    protected isLayerRotating = false;
    protected rotatingDepthOrIdx: number = -1; // depth (sunburst) 或 layerIdx (luopan)

    protected lastMouseAngle = 0;
    protected lastMoveAngle = 0;
    protected lastMoveTime = 0;
    protected velocity = 0;
    protected friction = 0.98;
    protected inertiaId: number | null = null;

    // 每层独立旋转偏移（弧度），子类可自定义 key 类型（number）
    protected layerRotations: Map<number, number> = new Map();

    constructor(container: HTMLElement) {
        this.container = container;
    }

    // 由子类实现具体绘制
    abstract draw(): void;

    // 子类可重写以处理 Shift+拖拽开始前的判断，返回 true 表示已处理（不会进行整体旋转）
    protected handleShiftDragStart(angle: number, radius: number, e: MouseEvent): boolean {
        return false;
    }

    // 子类可重写：Shift+拖拽移动
    protected handleShiftDragMove(angle: number, e: MouseEvent): void { }

    // 子类可重写：Shift+拖拽结束
    protected handleShiftDragEnd(): void { }

    // 子类可重写：双击处理
    protected abstract handleDblClick(e: MouseEvent): void;

    // 初始化 Canvas 和按钮（子类调用）
    protected initCanvas(extraClassName: string, hasControls = true) {
        this.container.empty();
        const wrapper = this.container.createDiv({ cls: extraClassName });
        this.canvas = wrapper.createEl('canvas', {
            cls: `${extraClassName}-canvas`,
            attr: { width: this.width, height: this.height }
        });
        this.ctx = this.canvas.getContext('2d')!;

        if (hasControls) {
            const controls = wrapper.createDiv({ cls: 'luopan-controls' });
            const resetBtn = controls.createEl('button', { text: '重置角度' });
            resetBtn.addEventListener('click', () => {
                this.stopInertia();
                this.rotation = 0;
                this.layerRotations.clear();
                this.velocity = 0;
                this.draw();
            });
        }
    }

    // 鼠标坐标转换
    protected getMouseAngle(e: MouseEvent): number {
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width / rect.width;
        const sy = this.canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * sx - this.centerX;
        const my = (e.clientY - rect.top) * sy - this.centerY;
        return Math.atan2(my, mx);
    }

    protected getMouseRadius(e: MouseEvent): number {
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width / rect.width;
        const sy = this.canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * sx - this.centerX;
        const my = (e.clientY - rect.top) * sy - this.centerY;
        return Math.hypot(mx, my);
    }

    // 事件绑定
    protected bindEvents() {
        const onMouseDown = (e: MouseEvent) => {
            this.stopInertia();
            const angle = this.getMouseAngle(e);
            const radius = this.getMouseRadius(e);

            if (e.shiftKey && this.handleShiftDragStart(angle, radius, e)) {
                this.isLayerRotating = true;
                this.lastMouseAngle = angle;
                this.canvas.style.cursor = 'ew-resize';
                e.preventDefault();
                return;
            }

            // 整体旋转
            this.isDragging = true;
            this.lastMouseAngle = angle;
            this.lastMoveAngle = angle;
            this.lastMoveTime = performance.now();
            this.canvas.style.cursor = 'grabbing';
            e.preventDefault();
        };

        const onMouseMove = (e: MouseEvent) => {
            if (this.isLayerRotating) {
                const newAngle = this.getMouseAngle(e);
                const delta = newAngle - this.lastMouseAngle;
                this.handleShiftDragMove(newAngle, e);
                this.lastMouseAngle = newAngle;
                return;
            }

            if (!this.isDragging) return;
            const newAngle = this.getMouseAngle(e);
            const delta = newAngle - this.lastMouseAngle;
            this.rotation += delta;
            this.lastMouseAngle = newAngle;
            this.draw();

            const now = performance.now();
            const dt = Math.min(0.1, (now - this.lastMoveTime) / 1000);
            if (dt > 0.01) {
                this.velocity = (newAngle - this.lastMoveAngle) / dt;
                this.lastMoveAngle = newAngle;
                this.lastMoveTime = now;
            }
        };

        const onMouseUp = () => {
            if (this.isLayerRotating) {
                this.isLayerRotating = false;
                this.canvas.style.cursor = 'grab';
                this.handleShiftDragEnd();
                return;
            }

            if (!this.isDragging) return;
            this.isDragging = false;
            this.canvas.style.cursor = 'grab';
            if (Math.abs(this.velocity) > 0.05) {
                this.startInertia();
            } else {
                this.velocity = 0;
            }
        };

        const onDblClick = (e: MouseEvent) => {
            this.handleDblClick(e);
        };

        this.canvas.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        this.canvas.addEventListener('dblclick', onDblClick);
    }

    // 惯性动画
    protected startInertia() {
        if (this.inertiaId) cancelAnimationFrame(this.inertiaId);
        let lastTime = performance.now();
        const step = (now: number) => {
            const dt = Math.min(0.033, (now - lastTime) / 1000);
            if (dt <= 0) {
                this.inertiaId = requestAnimationFrame(step);
                return;
            }
            this.velocity *= Math.pow(this.friction, dt * 60);
            this.rotation += this.velocity * dt;
            this.draw();
            lastTime = now;
            if (Math.abs(this.velocity) < 0.005) {
                this.velocity = 0;
                this.inertiaId = null;
                return;
            }
            this.inertiaId = requestAnimationFrame(step);
        };
        this.inertiaId = requestAnimationFrame(step);
    }

    protected stopInertia() {
        if (this.inertiaId) {
            cancelAnimationFrame(this.inertiaId);
            this.inertiaId = null;
        }
        this.velocity = 0;
    }

    public destroy() {
        this.stopInertia();
    }
}