"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => LuopanIntegratedPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian5 = require("obsidian");

// src/types.ts
var DEFAULT_SETTINGS = {
  showTopMarker: true,
  showSectorDividers: true
};
var DEFAULT_DATA = {
  layers: [
    { name: "\u4E24\u4EEA", items: ["\u9634", "\u9633"] },
    { name: "\u56DB\u8C61", items: ["\u8001\u9633", "\u5C11\u9634", "\u5C11\u9633", "\u8001\u9634"] },
    { name: "\u516B\u5366", items: ["\u2630", "\u2634", "\u2635", "\u2636", "\u2637", "\u2633", "\u2632", "\u2631"] }
  ],
  centerText: "",
  baseRadius: 100,
  radiusStep: 45,
  _format: "simple"
};

// src/parser.ts
function parseSimpleFormat(source) {
  const lines = source.split(/\r?\n/);
  const layers = [];
  const regex = /^\s*([\p{L}\p{N}]+)\s*:\s*\[(.*)\]\s*$/u;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "") continue;
    const match = trimmed.match(regex);
    if (!match) continue;
    const name = match[1];
    const itemsStr = match[2];
    const items = itemsStr.split(",").map((s) => s.trim()).filter((s) => s !== "");
    if (items.length > 0) {
      layers.push({ name, items });
    }
  }
  if (layers.length === 0) return null;
  return { ...DEFAULT_DATA, layers, _format: "simple" };
}
function parseJSONFormat(source) {
  try {
    const data = JSON.parse(source.trim());
    if (!data.layers || !Array.isArray(data.layers)) return null;
    return { ...DEFAULT_DATA, ...data, _format: "json" };
  } catch (e) {
    return null;
  }
}
function parseLuopanCode(source) {
  const trimmed = source.trim();
  if (trimmed.startsWith("{")) {
    return parseJSONFormat(trimmed);
  } else {
    return parseSimpleFormat(trimmed);
  }
}
function serializeLuopanData(data, format = data._format || "json") {
  if (format === "simple") {
    const lines = data.layers.map((layer) => {
      const itemsStr = layer.items.join(", ");
      return `${layer.name}: [${itemsStr}]`;
    });
    return lines.join("\n");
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
async function updateCodeBlock(file, oldSource, newData, plugin) {
  const format = newData._format || "json";
  const newSource = serializeLuopanData(newData, format);
  const content = await plugin.app.vault.read(file);
  const updated = content.replace(`\`\`\`luopan
${oldSource}
\`\`\``, `\`\`\`luopan
${newSource}
\`\`\``);
  if (updated !== content) {
    await plugin.app.vault.modify(file, updated);
  }
}
function extractFromFrontmatter(frontmatter) {
  const layerNames = ["\u4E24\u4EEA", "\u56DB\u8C61", "\u4E94\u884C", "\u516B\u5366", "\u5929\u5E72", "\u5730\u652F", "\u8282\u6C14", "\u516D\u5341\u56DB\u5366"];
  const layers = [];
  for (const name of layerNames) {
    const items = frontmatter[name];
    if (Array.isArray(items) && items.length > 0) {
      layers.push({ name, items: items.map(String) });
    }
  }
  if (layers.length === 0) return null;
  return { ...DEFAULT_DATA, layers, _format: "simple" };
}

// src/constants.ts
var LAYER_COLORS = {
  "\u4E24\u4EEA": "#FFD966",
  "\u56DB\u8C61": "#FFB347",
  "\u4E94\u884C": "#A5D6A5",
  "\u516B\u5366": "#7FB4FF",
  "\u5929\u5E72": "#CC99FF",
  "\u5730\u652F": "#99CCFF",
  "\u8282\u6C14": "#66CCCC",
  "24\u8282\u6C14": "#66CCCC",
  "\u516D\u5341\u56DB\u5366": "#FFA07A"
};

// src/modals.ts
var import_obsidian = require("obsidian");
var EditTextModal = class extends import_obsidian.Modal {
  constructor(app, current, resolve) {
    super(app);
    __publicField(this, "current");
    __publicField(this, "resolve");
    __publicField(this, "inputEl");
    this.current = current;
    this.resolve = resolve;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u7F16\u8F91\u7F57\u76D8\u6587\u5B57" });
    this.inputEl = contentEl.createEl("input", { value: this.current });
    this.inputEl.style.width = "100%";
    const buttonDiv = contentEl.createDiv({ cls: "modal-button-container" });
    const saveBtn = buttonDiv.createEl("button", { text: "\u4FDD\u5B58" });
    saveBtn.addEventListener("click", () => {
      this.resolve(this.inputEl.value);
      this.close();
    });
    const cancelBtn = buttonDiv.createEl("button", { text: "\u53D6\u6D88" });
    cancelBtn.addEventListener("click", () => {
      this.resolve(null);
      this.close();
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/renderer.ts
var import_obsidian2 = require("obsidian");

// src/base-renderer.ts
var BaseRotatableCanvas = class {
  constructor(container) {
    __publicField(this, "canvas");
    __publicField(this, "ctx");
    __publicField(this, "container");
    __publicField(this, "width", 800);
    __publicField(this, "height", 800);
    __publicField(this, "centerX", 400);
    __publicField(this, "centerY", 400);
    // 整体旋转
    __publicField(this, "rotation", 0);
    // 拖拽状态
    __publicField(this, "isDragging", false);
    __publicField(this, "isLayerRotating", false);
    __publicField(this, "rotatingDepthOrIdx", -1);
    // depth (sunburst) 或 layerIdx (luopan)
    __publicField(this, "lastMouseAngle", 0);
    __publicField(this, "lastMoveAngle", 0);
    __publicField(this, "lastMoveTime", 0);
    __publicField(this, "velocity", 0);
    __publicField(this, "friction", 0.98);
    __publicField(this, "inertiaId", null);
    // 每层独立旋转偏移（弧度），子类可自定义 key 类型（number）
    __publicField(this, "layerRotations", /* @__PURE__ */ new Map());
    this.container = container;
  }
  // 子类可重写以处理 Shift+拖拽开始前的判断，返回 true 表示已处理（不会进行整体旋转）
  handleShiftDragStart(angle, radius, e) {
    return false;
  }
  // 子类可重写：Shift+拖拽移动
  handleShiftDragMove(angle, e) {
  }
  // 子类可重写：Shift+拖拽结束
  handleShiftDragEnd() {
  }
  // 初始化 Canvas 和按钮（子类调用）
  initCanvas(extraClassName, hasControls = true) {
    this.container.empty();
    const wrapper = this.container.createDiv({ cls: extraClassName });
    this.canvas = wrapper.createEl("canvas", {
      cls: `${extraClassName}-canvas`,
      attr: { width: this.width, height: this.height }
    });
    this.ctx = this.canvas.getContext("2d");
    if (hasControls) {
      const controls = wrapper.createDiv({ cls: "luopan-controls" });
      const resetBtn = controls.createEl("button", { text: "\u91CD\u7F6E\u89D2\u5EA6" });
      resetBtn.addEventListener("click", () => {
        this.stopInertia();
        this.rotation = 0;
        this.layerRotations.clear();
        this.velocity = 0;
        this.draw();
      });
    }
  }
  // 鼠标坐标转换
  getMouseAngle(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = this.canvas.width / rect.width;
    const sy = this.canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * sx - this.centerX;
    const my = (e.clientY - rect.top) * sy - this.centerY;
    return Math.atan2(my, mx);
  }
  getMouseRadius(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = this.canvas.width / rect.width;
    const sy = this.canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * sx - this.centerX;
    const my = (e.clientY - rect.top) * sy - this.centerY;
    return Math.hypot(mx, my);
  }
  // 事件绑定
  bindEvents() {
    const onMouseDown = (e) => {
      this.stopInertia();
      const angle = this.getMouseAngle(e);
      const radius = this.getMouseRadius(e);
      if (e.shiftKey && this.handleShiftDragStart(angle, radius, e)) {
        this.isLayerRotating = true;
        this.lastMouseAngle = angle;
        this.canvas.style.cursor = "ew-resize";
        e.preventDefault();
        return;
      }
      this.isDragging = true;
      this.lastMouseAngle = angle;
      this.lastMoveAngle = angle;
      this.lastMoveTime = performance.now();
      this.canvas.style.cursor = "grabbing";
      e.preventDefault();
    };
    const onMouseMove = (e) => {
      if (this.isLayerRotating) {
        const newAngle2 = this.getMouseAngle(e);
        const delta2 = newAngle2 - this.lastMouseAngle;
        this.handleShiftDragMove(newAngle2, e);
        this.lastMouseAngle = newAngle2;
        return;
      }
      if (!this.isDragging) return;
      const newAngle = this.getMouseAngle(e);
      const delta = newAngle - this.lastMouseAngle;
      this.rotation += delta;
      this.lastMouseAngle = newAngle;
      this.draw();
      const now = performance.now();
      const dt = Math.min(0.1, (now - this.lastMoveTime) / 1e3);
      if (dt > 0.01) {
        this.velocity = (newAngle - this.lastMoveAngle) / dt;
        this.lastMoveAngle = newAngle;
        this.lastMoveTime = now;
      }
    };
    const onMouseUp = () => {
      if (this.isLayerRotating) {
        this.isLayerRotating = false;
        this.canvas.style.cursor = "grab";
        this.handleShiftDragEnd();
        return;
      }
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.style.cursor = "grab";
      if (Math.abs(this.velocity) > 0.05) {
        this.startInertia();
      } else {
        this.velocity = 0;
      }
    };
    const onDblClick = (e) => {
      this.handleDblClick(e);
    };
    this.canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    this.canvas.addEventListener("dblclick", onDblClick);
  }
  // 惯性动画
  startInertia() {
    if (this.inertiaId) cancelAnimationFrame(this.inertiaId);
    let lastTime = performance.now();
    const step = (now) => {
      const dt = Math.min(0.033, (now - lastTime) / 1e3);
      if (dt <= 0) {
        this.inertiaId = requestAnimationFrame(step);
        return;
      }
      this.velocity *= Math.pow(this.friction, dt * 60);
      this.rotation += this.velocity * dt;
      this.draw();
      lastTime = now;
      if (Math.abs(this.velocity) < 5e-3) {
        this.velocity = 0;
        this.inertiaId = null;
        return;
      }
      this.inertiaId = requestAnimationFrame(step);
    };
    this.inertiaId = requestAnimationFrame(step);
  }
  stopInertia() {
    if (this.inertiaId) {
      cancelAnimationFrame(this.inertiaId);
      this.inertiaId = null;
    }
    this.velocity = 0;
  }
  destroy() {
    this.stopInertia();
  }
};

// src/renderer.ts
var LuopanRenderer = class extends BaseRotatableCanvas {
  constructor(container, data, file, oldSource, onDataChange, plugin, showTopMarker, showSectorDividers) {
    super(container);
    __publicField(this, "data");
    __publicField(this, "layers");
    __publicField(this, "textZones", []);
    __publicField(this, "file");
    __publicField(this, "oldSource");
    __publicField(this, "plugin");
    __publicField(this, "onDataChange");
    __publicField(this, "showTopMarker");
    __publicField(this, "showSectorDividers");
    this.data = data;
    this.file = file;
    this.oldSource = oldSource;
    this.onDataChange = onDataChange;
    this.plugin = plugin;
    this.showTopMarker = showTopMarker;
    this.showSectorDividers = showSectorDividers;
    this.computeLayout();
    this.initCanvas("luopan-container");
    this.bindEvents();
    this.canvas.addEventListener("click", this.onClick.bind(this));
    this.draw();
  }
  computeLayout() {
    const base = this.data.baseRadius || 100;
    const step = this.data.radiusStep || 45;
    this.layers = this.data.layers.map((layer, idx) => {
      const radius = base + idx * step;
      const fontSize = layer.fontSize || (layer.items.length > 16 ? 16 : layer.items.length > 8 ? 20 : 24);
      const color = layer.color || LAYER_COLORS[layer.name] || "#CCCCCC";
      return { ...layer, radius, fontSize, color };
    });
  }
  // 根据半径获取层索引
  getLayerIndex(radius) {
    for (let li = 0; li < this.layers.length; li++) {
      const inner = li === 0 ? 70 : this.layers[li - 1].radius;
      const outer = this.layers[li].radius;
      if (radius >= inner && radius <= outer) return li;
    }
    return null;
  }
  // Shift+拖拽开始
  handleShiftDragStart(angle, radius, e) {
    const li = this.getLayerIndex(radius);
    if (li !== null) {
      this.rotatingDepthOrIdx = li;
      return true;
    }
    return false;
  }
  // Shift+拖拽移动
  handleShiftDragMove(angle, e) {
    const li = this.rotatingDepthOrIdx;
    const currentOffset = this.layerRotations.get(li) || 0;
    const delta = angle - this.lastMouseAngle;
    this.layerRotations.set(li, currentOffset + delta);
    this.draw();
  }
  // Shift+拖拽结束：循环移位并保存
  async handleShiftDragEnd() {
    const li = this.rotatingDepthOrIdx;
    const layer = this.layers[li];
    const items = layer.items;
    if (items.length > 1) {
      const anglePerItem = 2 * Math.PI / items.length;
      const offset = this.layerRotations.get(li) || 0;
      const steps = Math.round(offset / anglePerItem);
      if (steps !== 0) {
        const normalizedSteps = (steps % items.length + items.length) % items.length;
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
  draw() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.ctx.fillStyle = "#1e1e2f";
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);
    this.ctx.rotate(this.rotation);
    this.ctx.translate(-this.centerX, -this.centerY);
    this.textZones = [];
    if (this.showSectorDividers) {
      for (let li = 0; li < this.layers.length; li++) {
        const layer = this.layers[li];
        const count = layer.items.length;
        if (count === 0) continue;
        const angleStep = 360 / count;
        const layerOffset = this.layerRotations.get(li) || 0;
        for (let i = 0; i < count; i++) {
          const ang = i * angleStep + layerOffset * 180 / Math.PI;
          const rad = ang * Math.PI / 180;
          const startRadius = layer.radius - 10;
          const endRadius = layer.radius + 5;
          const x1 = this.centerX + startRadius * Math.cos(rad);
          const y1 = this.centerY + startRadius * Math.sin(rad);
          const x2 = this.centerX + endRadius * Math.cos(rad);
          const y2 = this.centerY + endRadius * Math.sin(rad);
          this.ctx.beginPath();
          this.ctx.moveTo(x1, y1);
          this.ctx.lineTo(x2, y2);
          this.ctx.strokeStyle = "rgba(150, 150, 150, 0.3)";
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }
    for (let li = 0; li < this.layers.length; li++) {
      const layer = this.layers[li];
      const items = layer.items;
      const count = items.length;
      if (count === 0) continue;
      const angleStep = 360 / count;
      const layerOffset = this.layerRotations.get(li) || 0;
      for (let i = 0; i < count; i++) {
        const ang = i * angleStep + layerOffset * 180 / Math.PI;
        const rad = ang * Math.PI / 180;
        const x1 = this.centerX + (layer.radius - 8) * Math.cos(rad);
        const y1 = this.centerY + (layer.radius - 8) * Math.sin(rad);
        const x2 = this.centerX + (layer.radius + 4) * Math.cos(rad);
        const y2 = this.centerY + (layer.radius + 4) * Math.sin(rad);
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.strokeStyle = "#aaa";
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
      }
      for (let i = 0; i < count; i++) {
        let text = items[i];
        const linkMatch = text.match(/\[\[([^\]]+)\]\]/);
        let displayText = text;
        let linkTarget = null;
        if (linkMatch) {
          displayText = linkMatch[1];
          linkTarget = linkMatch[1];
        }
        const ang = i * angleStep + layerOffset * 180 / Math.PI;
        const rad = ang * Math.PI / 180;
        const worldX = this.centerX + layer.radius * Math.cos(rad);
        const worldY = this.centerY + layer.radius * Math.sin(rad);
        const cosR = Math.cos(this.rotation);
        const sinR = Math.sin(this.rotation);
        const dx = worldX - this.centerX;
        const dy = worldY - this.centerY;
        const screenX = this.centerX + dx * cosR - dy * sinR;
        const screenY = this.centerY + dx * sinR + dy * cosR;
        const rotate = (ang + 90) % 360;
        this.ctx.save();
        this.ctx.translate(worldX, worldY);
        this.ctx.rotate(rotate * Math.PI / 180);
        this.ctx.font = `${layer.fontSize}px "Microsoft YaHei", SimHei, sans-serif`;
        this.ctx.fillStyle = layer.color;
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
        this.ctx.fillText(displayText, 0, 0);
        this.ctx.restore();
        this.textZones.push({
          x: screenX,
          y: screenY,
          layerIdx: li,
          itemIdx: i,
          text,
          link: linkTarget || void 0
        });
      }
    }
    this.drawTaiji(this.centerX, this.centerY, 70);
    if (this.data.centerText) {
      this.ctx.font = '28px "Microsoft YaHei", SimHei, sans-serif';
      this.ctx.fillStyle = "#FFFFFF";
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.fillText(this.data.centerText, this.centerX, this.centerY);
    }
    this.ctx.restore();
    if (this.showTopMarker) {
      const topY = this.centerY - (this.data.baseRadius + this.data.radiusStep * this.layers.length + 30);
      this.ctx.beginPath();
      this.ctx.moveTo(this.centerX, this.centerY);
      this.ctx.lineTo(this.centerX, topY);
      this.ctx.strokeStyle = "#FF8888";
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
    }
  }
  drawTaiji(cx, cy, r) {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#000";
    this.ctx.fill();
    this.ctx.strokeStyle = "#fff";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
    this.ctx.fillStyle = "#fff";
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy - r / 2, r / 2, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#fff";
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy + r / 2, r / 2, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#000";
    this.ctx.fill();
    const eyeR = r / 12;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy - r / 2, eyeR, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#000";
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy - r / 2, eyeR / 2, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#fff";
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy + r / 2, eyeR, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#fff";
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy + r / 2, eyeR / 2, 0, 2 * Math.PI);
    this.ctx.fillStyle = "#000";
    this.ctx.fill();
    this.ctx.restore();
  }
  // Ctrl+单击跳转
  onClick(e) {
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
          new import_obsidian2.Notice(`\u672A\u627E\u5230\u7B14\u8BB0: ${hit.link}`);
        }
      } else {
        this.openNoteByTitle(hit.text);
      }
      e.preventDefault();
      e.stopPropagation();
    }
  }
  openNoteByTitle(title) {
    const cleanTitle = title.replace(/^\[\[|\]\]$/g, "");
    const file = this.plugin.app.metadataCache.getFirstLinkpathDest(cleanTitle, "");
    if (file) {
      this.plugin.app.workspace.openLinkText(cleanTitle, "", false);
    } else {
      new import_obsidian2.Notice(`\u672A\u627E\u5230\u6807\u9898\u4E3A\u201C${cleanTitle}\u201D\u7684\u7B14\u8BB0`);
    }
  }
  // 双击编辑文字
  async handleDblClick(e) {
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
              new import_obsidian2.Notice(`\u672A\u627E\u5230\u7B14\u8BB0: ${zone.link}`);
            }
            break;
          }
        }
      }
    }
  }
  promptForText(current) {
    return new Promise((resolve) => {
      const modal = new EditTextModal(this.plugin.app, current, resolve);
      modal.open();
    });
  }
};

// src/settings.ts
var import_obsidian3 = require("obsidian");
var LuopanSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    __publicField(this, "plugin");
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "\u7F57\u76D8\u63D2\u4EF6\u8BBE\u7F6E" });
    new import_obsidian3.Setting(containerEl).setName("\u663E\u793A\u9876\u90E8\u53C2\u8003\u523B\u7EBF").setDesc("\u4ECE\u5706\u5FC3\u5230\u6B63\u4E0A\u65B9\u7ED8\u5236\u4E00\u6761\u7EC6\u7EBF\uFF08\u4E0D\u968F\u7F57\u76D8\u65CB\u8F6C\uFF09").addToggle((toggle) => toggle.setValue(this.plugin.settings.showTopMarker).onChange(async (value) => {
      this.plugin.settings.showTopMarker = value;
      await this.plugin.saveSettings();
      this.plugin.refreshAllRenderers();
    }));
    new import_obsidian3.Setting(containerEl).setName("\u663E\u793A\u6247\u533A\u5206\u754C\u7EBF").setDesc("\u5728\u6BCF\u4E2A\u6247\u533A\u4E4B\u95F4\u7ED8\u5236\u5F88\u865A\u7684\u534A\u900F\u660E\u5F84\u5411\u7EC6\u7EBF").addToggle((toggle) => toggle.setValue(this.plugin.settings.showSectorDividers).onChange(async (value) => {
      this.plugin.settings.showSectorDividers = value;
      await this.plugin.saveSettings();
      this.plugin.refreshAllRenderers();
    }));
  }
};

// src/sunburst.ts
var import_obsidian4 = require("obsidian");
function buildHeadingTree(headings) {
  const roots = [];
  const stack = [];
  for (const h of headings) {
    const node = {
      text: h.text,
      level: h.level,
      children: [],
      rawLine: h.raw,
      file: h.file,
      line: h.line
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
var SunburstRenderer = class extends BaseRotatableCanvas {
  constructor(container, noteData, plugin) {
    super(container);
    __publicField(this, "roots");
    __publicField(this, "maxDepth");
    __publicField(this, "textZones", []);
    __publicField(this, "plugin");
    // 用于 Shift+拖拽时保存扇区信息
    __publicField(this, "dragTarget", null);
    this.plugin = plugin;
    this.roots = noteData.map((data) => ({
      text: data.noteName,
      level: 0,
      children: buildHeadingTree(data.headings)
    }));
    const maxLevel = Math.max(0, ...noteData.flatMap((d) => d.headings.map((h) => h.level)));
    this.maxDepth = maxLevel + 1;
    this.initCanvas("sunburst-container");
    this.bindEvents();
    this.draw();
  }
  // 获取深度（根据半径）
  getDepth(radius) {
    const totalRadius = 350;
    const radiusStep = totalRadius / this.maxDepth;
    return Math.floor(radius / radiusStep);
  }
  // 命中测试
  hitTest(angle, radius, depth) {
    if (depth < 0 || depth > this.maxDepth) return null;
    const totalRadius = 350;
    const radiusStep = totalRadius / this.maxDepth;
    const innerRadius = depth * radiusStep;
    const outerRadius = innerRadius + radiusStep;
    if (radius < innerRadius || radius > outerRadius) return null;
    const searchParent = (nodes, startAngle2, endAngle2, currentDepth) => {
      if (currentDepth === depth - 1) {
        return { parentChildren: nodes, startAngle: startAngle2, endAngle: endAngle2 };
      }
      const layerOffset2 = this.layerRotations.get(currentDepth) || 0;
      const adjustedStart2 = startAngle2 + layerOffset2;
      const adjustedEnd2 = endAngle2 + layerOffset2;
      const totalAngle2 = adjustedEnd2 - adjustedStart2;
      const anglePerNode2 = totalAngle2 / nodes.length;
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const childStart = adjustedStart2 + i * anglePerNode2;
        const childEnd = childStart + anglePerNode2;
        if (node.children.length > 0 && currentDepth < depth - 1) {
          const result = searchParent(node.children, childStart, childEnd, currentDepth + 1);
          if (result) return result;
        }
      }
      return null;
    };
    if (depth === 0) {
      const layerOffset2 = this.layerRotations.get(0) || 0;
      const adjustedStart2 = layerOffset2;
      const adjustedEnd2 = 2 * Math.PI + layerOffset2;
      const totalAngle2 = adjustedEnd2 - adjustedStart2;
      const anglePerNode2 = totalAngle2 / this.roots.length;
      const localAngle2 = ((angle - adjustedStart2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      const index2 = Math.floor(localAngle2 / anglePerNode2);
      if (index2 >= 0 && index2 < this.roots.length) {
        return { depth: 0, parentChildren: this.roots, originalIndex: index2, node: this.roots[index2] };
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
  handleShiftDragStart(angle, radius, e) {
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
  handleShiftDragMove(angle, e) {
    const depth = this.rotatingDepthOrIdx;
    const currentOffset = this.layerRotations.get(depth) || 0;
    const delta = angle - this.lastMouseAngle;
    this.layerRotations.set(depth, currentOffset + delta);
    this.draw();
  }
  // Shift+拖拽结束：循环移位该层
  handleShiftDragEnd() {
    const depth = this.rotatingDepthOrIdx;
    if (this.dragTarget && this.dragTarget.parentChildren.length > 1) {
      const parentChildren = this.dragTarget.parentChildren;
      const anglePerNode = 2 * Math.PI / parentChildren.length;
      const offset = this.layerRotations.get(depth) || 0;
      const steps = Math.round(offset / anglePerNode);
      if (steps !== 0) {
        const normalizedSteps = (steps % parentChildren.length + parentChildren.length) % parentChildren.length;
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
  draw() {
    if (!this.ctx || this.roots.length === 0) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.ctx.fillStyle = "#1e1e2f";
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
  drawArc(nodes, startAngle, endAngle, depth, radiusStep) {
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
    const bgColor = style.getPropertyValue("--background-primary").trim() || "#1e1e2f";
    const textColor = style.getPropertyValue("--text-normal").trim() || "#ffffff";
    nodes.forEach((node, i) => {
      const a1 = adjustedStart + i * anglePerNode;
      const a2 = a1 + anglePerNode;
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
      this.ctx.globalAlpha = 1;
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
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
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
  getThemeColors() {
    const style = getComputedStyle(document.body);
    const accent = style.getPropertyValue("--interactive-accent").trim() || "#7f6df2";
    const textAccent = style.getPropertyValue("--text-accent").trim() || accent;
    const bg1 = style.getPropertyValue("--background-primary").trim() || "#1e1e2f";
    const bg2 = style.getPropertyValue("--background-secondary").trim() || "#252532";
    return [
      accent,
      textAccent,
      this.adjustColor(accent, 0.8),
      this.adjustColor(textAccent, 1.2),
      this.adjustColor(bg2, 1.3),
      this.adjustColor(bg1, 1.5)
    ];
  }
  adjustColor(color, factor) {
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
  async handleDblClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = this.canvas.width / rect.width;
    const sy = this.canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * sx;
    const my = (e.clientY - rect.top) * sy;
    let hit = null;
    let minDist = 20;
    for (const zone of this.textZones) {
      const dx = zone.x - mx, dy = zone.y - my;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        minDist = dist;
        hit = zone;
      }
    }
    if (hit && hit.node.file && hit.node.line !== void 0) {
      const node = hit.node;
      const newText = await this.promptForText(node.text);
      if (newText !== null && newText !== node.text) {
        node.text = newText;
        const prefix = "#".repeat(node.level);
        const newRaw = `${prefix} ${newText}`;
        await this.updateHeadingInFile(node.file, node.line, newRaw);
        node.rawLine = newRaw;
        this.draw();
      }
    }
  }
  async updateHeadingInFile(file, line, newRaw) {
    const content = await this.plugin.app.vault.read(file);
    const lines = content.split("\n");
    if (line < 0 || line >= lines.length) {
      new import_obsidian4.Notice("\u884C\u53F7\u65E0\u6548\uFF0C\u65E0\u6CD5\u66F4\u65B0");
      return;
    }
    lines[line] = newRaw;
    const newContent = lines.join("\n");
    await this.plugin.app.vault.modify(file, newContent);
    new import_obsidian4.Notice("\u6807\u9898\u5DF2\u66F4\u65B0");
  }
  promptForText(current) {
    return new Promise((resolve) => {
      const modal = new EditTextModal(this.plugin.app, current, resolve);
      modal.open();
    });
  }
};
async function getHeadingsFromFile(file, plugin) {
  const cache = plugin.app.metadataCache.getFileCache(file);
  const lines = (await plugin.app.vault.read(file)).split("\n");
  if (!(cache == null ? void 0 : cache.headings)) return [];
  return cache.headings.map((h) => ({
    level: h.level,
    text: h.heading,
    line: h.position.start.line,
    raw: lines[h.position.start.line],
    file
  }));
}

// src/main.ts
var LuopanIntegratedPlugin = class extends import_obsidian5.Plugin {
  constructor() {
    super(...arguments);
    __publicField(this, "settings");
    __publicField(this, "activeRenderers", /* @__PURE__ */ new Set());
  }
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new LuopanSettingTab(this.app, this));
    this.registerMarkdownCodeBlockProcessor("luopan", async (source, el, ctx) => {
      const lines = source.trim().split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
      if (lines.length === 0) {
        el.createEl("div", { text: "\u7A7A\u4EE3\u7801\u5757" });
        return;
      }
      const firstLine = lines[0].toLowerCase();
      if (firstLine === "sun" || firstLine === "sunburst") {
        const noteLinks = [];
        for (let i = 1; i < lines.length; i++) {
          const match = lines[i].match(/^\[\[(.+)\]\]$/);
          if (match) noteLinks.push(match[1]);
        }
        if (noteLinks.length === 0) {
          const abstractFile = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
          if (abstractFile instanceof import_obsidian5.TFile) noteLinks.push(abstractFile.basename);
        }
        const allHeadings = [];
        for (const link of noteLinks) {
          const file2 = this.app.metadataCache.getFirstLinkpathDest(link, ctx.sourcePath);
          if (file2 instanceof import_obsidian5.TFile) {
            const headings = await getHeadingsFromFile(file2, this);
            allHeadings.push({ noteName: file2.basename, headings });
          } else {
            new import_obsidian5.Notice(`\u672A\u627E\u5230\u7B14\u8BB0: ${link}`);
          }
        }
        if (allHeadings.length === 0) {
          el.createEl("div", { text: "\u6CA1\u6709\u6709\u6548\u7684\u7B14\u8BB0" });
          return;
        }
        const renderer2 = new SunburstRenderer(el, allHeadings, this);
        const child2 = new import_obsidian5.MarkdownRenderChild(el);
        child2.onunload = () => renderer2.destroy();
        ctx.addChild(child2);
        return;
      }
      const data = parseLuopanCode(source);
      if (!data) {
        el.createEl("div", { text: "\u65E0\u6548\u7684\u7F57\u76D8\u6570\u636E\u683C\u5F0F" });
        return;
      }
      const file = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
      if (!(file instanceof import_obsidian5.TFile)) return;
      const renderer = new LuopanRenderer(
        el,
        data,
        file,
        source,
        () => {
        },
        this,
        this.settings.showTopMarker,
        this.settings.showSectorDividers
      );
      this.activeRenderers.add(renderer);
      const child = new import_obsidian5.MarkdownRenderChild(el);
      child.onunload = () => {
        renderer.destroy();
        this.activeRenderers.delete(renderer);
      };
      ctx.addChild(child);
    });
    this.registerMarkdownPostProcessor(async (el, ctx) => {
      const links = el.querySelectorAll("a.internal-link");
      Array.from(links).forEach((link) => {
        var _a;
        if (link.textContent !== "\u7F57\u76D8") return;
        const targetPath = link.getAttribute("data-href") || link.getAttribute("href");
        if (!targetPath) return;
        const targetFile = this.app.metadataCache.getFirstLinkpathDest(targetPath, ctx.sourcePath);
        if (!targetFile) return;
        const cache = this.app.metadataCache.getFileCache(targetFile);
        const frontmatter = cache == null ? void 0 : cache.frontmatter;
        if (!frontmatter) return;
        const data = extractFromFrontmatter(frontmatter);
        if (!data) return;
        const container = document.createElement("div");
        new LuopanRenderer(
          container,
          data,
          targetFile,
          "",
          () => {
          },
          this,
          this.settings.showTopMarker,
          this.settings.showSectorDividers
        );
        (_a = link.parentNode) == null ? void 0 : _a.replaceChild(container, link);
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
    this.activeRenderers.forEach((renderer) => {
      renderer.showTopMarker = this.settings.showTopMarker;
      renderer.showSectorDividers = this.settings.showSectorDividers;
      renderer.draw();
    });
  }
  onunload() {
    this.activeRenderers.forEach((r) => r.destroy());
    this.activeRenderers.clear();
  }
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL21haW4udHMiLCAic3JjL3R5cGVzLnRzIiwgInNyYy9wYXJzZXIudHMiLCAic3JjL2NvbnN0YW50cy50cyIsICJzcmMvbW9kYWxzLnRzIiwgInNyYy9yZW5kZXJlci50cyIsICJzcmMvYmFzZS1yZW5kZXJlci50cyIsICJzcmMvc2V0dGluZ3MudHMiLCAic3JjL3N1bmJ1cnN0LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQge1xyXG4gICAgUGx1Z2luLFxyXG4gICAgVEZpbGUsXHJcbiAgICBOb3RpY2UsXHJcbiAgICBNYXJrZG93blJlbmRlckNoaWxkXHJcbn0gZnJvbSAnb2JzaWRpYW4nO1xyXG5pbXBvcnQgeyBMdW9wYW5TZXR0aW5ncywgREVGQVVMVF9TRVRUSU5HUyB9IGZyb20gJy4vdHlwZXMnO1xyXG5pbXBvcnQgeyBwYXJzZUx1b3BhbkNvZGUsIGV4dHJhY3RGcm9tRnJvbnRtYXR0ZXIgfSBmcm9tICcuL3BhcnNlcic7XHJcbmltcG9ydCB7IEx1b3BhblJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XHJcbmltcG9ydCB7IEx1b3BhblNldHRpbmdUYWIgfSBmcm9tICcuL3NldHRpbmdzJztcclxuaW1wb3J0IHsgU3VuYnVyc3RSZW5kZXJlciwgZ2V0SGVhZGluZ3NGcm9tRmlsZSB9IGZyb20gJy4vc3VuYnVyc3QnO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgTHVvcGFuSW50ZWdyYXRlZFBsdWdpbiBleHRlbmRzIFBsdWdpbiB7XHJcbiAgICBzZXR0aW5ncyE6IEx1b3BhblNldHRpbmdzO1xyXG4gICAgcHJpdmF0ZSBhY3RpdmVSZW5kZXJlcnM6IFNldDxMdW9wYW5SZW5kZXJlcj4gPSBuZXcgU2V0KCk7XHJcblxyXG4gICAgYXN5bmMgb25sb2FkKCkge1xyXG4gICAgICAgIGF3YWl0IHRoaXMubG9hZFNldHRpbmdzKCk7XHJcbiAgICAgICAgdGhpcy5hZGRTZXR0aW5nVGFiKG5ldyBMdW9wYW5TZXR0aW5nVGFiKHRoaXMuYXBwLCB0aGlzKSk7XHJcblxyXG4gICAgICAgIC8vIFx1N0VERlx1NEUwMFx1NTkwNFx1NzQwNiBsdW9wYW4gXHU0RUUzXHU3ODAxXHU1NzU3XHVGRjFBXHU2NTJGXHU2MzAxXHU2NjZFXHU5MDFBXHU3RjU3XHU3NkQ4XHU1NDhDIHN1bmJ1cnN0IFx1NkEyMVx1NUYwRlxyXG4gICAgICAgIHRoaXMucmVnaXN0ZXJNYXJrZG93bkNvZGVCbG9ja1Byb2Nlc3NvcignbHVvcGFuJywgYXN5bmMgKHNvdXJjZSwgZWwsIGN0eCkgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCBsaW5lcyA9IHNvdXJjZS50cmltKCkuc3BsaXQoL1xccj9cXG4vKS5tYXAobCA9PiBsLnRyaW0oKSkuZmlsdGVyKGwgPT4gbC5sZW5ndGggPiAwKTtcclxuICAgICAgICAgICAgaWYgKGxpbmVzLmxlbmd0aCA9PT0gMCkge1xyXG4gICAgICAgICAgICAgICAgZWwuY3JlYXRlRWwoJ2RpdicsIHsgdGV4dDogJ1x1N0E3QVx1NEVFM1x1NzgwMVx1NTc1NycgfSk7XHJcbiAgICAgICAgICAgICAgICByZXR1cm47XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIGNvbnN0IGZpcnN0TGluZSA9IGxpbmVzWzBdLnRvTG93ZXJDYXNlKCk7XHJcblxyXG4gICAgICAgICAgICAvLyBcdTg5RTZcdTUzRDFcdThCQ0RcdTY1MkZcdTYzMDEgc3VuIFx1NjIxNiBzdW5idXJzdFxyXG4gICAgICAgICAgICBpZiAoZmlyc3RMaW5lID09PSAnc3VuJyB8fCBmaXJzdExpbmUgPT09ICdzdW5idXJzdCcpIHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IG5vdGVMaW5rczogc3RyaW5nW10gPSBbXTtcclxuICAgICAgICAgICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgbGluZXMubGVuZ3RoOyBpKyspIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBtYXRjaCA9IGxpbmVzW2ldLm1hdGNoKC9eXFxbXFxbKC4rKVxcXVxcXSQvKTtcclxuICAgICAgICAgICAgICAgICAgICBpZiAobWF0Y2gpIG5vdGVMaW5rcy5wdXNoKG1hdGNoWzFdKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIGlmIChub3RlTGlua3MubGVuZ3RoID09PSAwKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgYWJzdHJhY3RGaWxlID0gdGhpcy5hcHAudmF1bHQuZ2V0QWJzdHJhY3RGaWxlQnlQYXRoKGN0eC5zb3VyY2VQYXRoKTtcclxuICAgICAgICAgICAgICAgICAgICBpZiAoYWJzdHJhY3RGaWxlIGluc3RhbmNlb2YgVEZpbGUpIG5vdGVMaW5rcy5wdXNoKGFic3RyYWN0RmlsZS5iYXNlbmFtZSk7XHJcbiAgICAgICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAgICAgY29uc3QgYWxsSGVhZGluZ3M6IHsgbm90ZU5hbWU6IHN0cmluZzsgaGVhZGluZ3M6IEF3YWl0ZWQ8UmV0dXJuVHlwZTx0eXBlb2YgZ2V0SGVhZGluZ3NGcm9tRmlsZT4+IH1bXSA9IFtdO1xyXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBsaW5rIG9mIG5vdGVMaW5rcykge1xyXG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IGZpbGUgPSB0aGlzLmFwcC5tZXRhZGF0YUNhY2hlLmdldEZpcnN0TGlua3BhdGhEZXN0KGxpbmssIGN0eC5zb3VyY2VQYXRoKTtcclxuICAgICAgICAgICAgICAgICAgICBpZiAoZmlsZSBpbnN0YW5jZW9mIFRGaWxlKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGhlYWRpbmdzID0gYXdhaXQgZ2V0SGVhZGluZ3NGcm9tRmlsZShmaWxlLCB0aGlzKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgYWxsSGVhZGluZ3MucHVzaCh7IG5vdGVOYW1lOiBmaWxlLmJhc2VuYW1lLCBoZWFkaW5ncyB9KTtcclxuICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBuZXcgTm90aWNlKGBcdTY3MkFcdTYyN0VcdTUyMzBcdTdCMTRcdThCQjA6ICR7bGlua31gKTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAgICAgaWYgKGFsbEhlYWRpbmdzLmxlbmd0aCA9PT0gMCkge1xyXG4gICAgICAgICAgICAgICAgICAgIGVsLmNyZWF0ZUVsKCdkaXYnLCB7IHRleHQ6ICdcdTZDQTFcdTY3MDlcdTY3MDlcdTY1NDhcdTc2ODRcdTdCMTRcdThCQjAnIH0pO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgICAgICBjb25zdCByZW5kZXJlciA9IG5ldyBTdW5idXJzdFJlbmRlcmVyKGVsLCBhbGxIZWFkaW5ncywgdGhpcyk7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBjaGlsZCA9IG5ldyBNYXJrZG93blJlbmRlckNoaWxkKGVsKTtcclxuICAgICAgICAgICAgICAgIGNoaWxkLm9udW5sb2FkID0gKCkgPT4gcmVuZGVyZXIuZGVzdHJveSgpO1xyXG4gICAgICAgICAgICAgICAgY3R4LmFkZENoaWxkKGNoaWxkKTtcclxuICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gLS0tIFx1NjY2RVx1OTAxQVx1N0Y1N1x1NzZEOFx1NkEyMVx1NUYwRiAtLS1cclxuICAgICAgICAgICAgY29uc3QgZGF0YSA9IHBhcnNlTHVvcGFuQ29kZShzb3VyY2UpO1xyXG4gICAgICAgICAgICBpZiAoIWRhdGEpIHtcclxuICAgICAgICAgICAgICAgIGVsLmNyZWF0ZUVsKCdkaXYnLCB7IHRleHQ6ICdcdTY1RTBcdTY1NDhcdTc2ODRcdTdGNTdcdTc2RDhcdTY1NzBcdTYzNkVcdTY4M0NcdTVGMEYnIH0pO1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIGNvbnN0IGZpbGUgPSB0aGlzLmFwcC52YXVsdC5nZXRBYnN0cmFjdEZpbGVCeVBhdGgoY3R4LnNvdXJjZVBhdGgpO1xyXG4gICAgICAgICAgICBpZiAoIShmaWxlIGluc3RhbmNlb2YgVEZpbGUpKSByZXR1cm47XHJcblxyXG4gICAgICAgICAgICBjb25zdCByZW5kZXJlciA9IG5ldyBMdW9wYW5SZW5kZXJlcihcclxuICAgICAgICAgICAgICAgIGVsLCBkYXRhLCBmaWxlLCBzb3VyY2UsXHJcbiAgICAgICAgICAgICAgICAoKSA9PiB7IH0sXHJcbiAgICAgICAgICAgICAgICB0aGlzLFxyXG4gICAgICAgICAgICAgICAgdGhpcy5zZXR0aW5ncy5zaG93VG9wTWFya2VyLFxyXG4gICAgICAgICAgICAgICAgdGhpcy5zZXR0aW5ncy5zaG93U2VjdG9yRGl2aWRlcnNcclxuICAgICAgICAgICAgKTtcclxuICAgICAgICAgICAgdGhpcy5hY3RpdmVSZW5kZXJlcnMuYWRkKHJlbmRlcmVyKTtcclxuXHJcbiAgICAgICAgICAgIGNvbnN0IGNoaWxkID0gbmV3IE1hcmtkb3duUmVuZGVyQ2hpbGQoZWwpO1xyXG4gICAgICAgICAgICBjaGlsZC5vbnVubG9hZCA9ICgpID0+IHtcclxuICAgICAgICAgICAgICAgIHJlbmRlcmVyLmRlc3Ryb3koKTtcclxuICAgICAgICAgICAgICAgIHRoaXMuYWN0aXZlUmVuZGVyZXJzLmRlbGV0ZShyZW5kZXJlcik7XHJcbiAgICAgICAgICAgIH07XHJcbiAgICAgICAgICAgIGN0eC5hZGRDaGlsZChjaGlsZCk7XHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIC8vIFx1NTE4NVx1ODA1NFx1N0Y1N1x1NzZEOFx1OTRGRVx1NjNBNSBbW1x1N0IxNFx1OEJCMFx1NTQwRHxcdTdGNTdcdTc2RDhdXVxyXG4gICAgICAgIHRoaXMucmVnaXN0ZXJNYXJrZG93blBvc3RQcm9jZXNzb3IoYXN5bmMgKGVsLCBjdHgpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgbGlua3MgPSBlbC5xdWVyeVNlbGVjdG9yQWxsKCdhLmludGVybmFsLWxpbmsnKTtcclxuICAgICAgICAgICAgQXJyYXkuZnJvbShsaW5rcykuZm9yRWFjaChsaW5rID0+IHtcclxuICAgICAgICAgICAgICAgIGlmIChsaW5rLnRleHRDb250ZW50ICE9PSAnXHU3RjU3XHU3NkQ4JykgcmV0dXJuO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgdGFyZ2V0UGF0aCA9IGxpbmsuZ2V0QXR0cmlidXRlKCdkYXRhLWhyZWYnKSB8fCBsaW5rLmdldEF0dHJpYnV0ZSgnaHJlZicpO1xyXG4gICAgICAgICAgICAgICAgaWYgKCF0YXJnZXRQYXRoKSByZXR1cm47XHJcbiAgICAgICAgICAgICAgICBjb25zdCB0YXJnZXRGaWxlID0gdGhpcy5hcHAubWV0YWRhdGFDYWNoZS5nZXRGaXJzdExpbmtwYXRoRGVzdCh0YXJnZXRQYXRoLCBjdHguc291cmNlUGF0aCk7XHJcbiAgICAgICAgICAgICAgICBpZiAoIXRhcmdldEZpbGUpIHJldHVybjtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGNhY2hlID0gdGhpcy5hcHAubWV0YWRhdGFDYWNoZS5nZXRGaWxlQ2FjaGUodGFyZ2V0RmlsZSk7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBmcm9udG1hdHRlciA9IGNhY2hlPy5mcm9udG1hdHRlcjtcclxuICAgICAgICAgICAgICAgIGlmICghZnJvbnRtYXR0ZXIpIHJldHVybjtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGRhdGEgPSBleHRyYWN0RnJvbUZyb250bWF0dGVyKGZyb250bWF0dGVyKTtcclxuICAgICAgICAgICAgICAgIGlmICghZGF0YSkgcmV0dXJuO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XHJcbiAgICAgICAgICAgICAgICBuZXcgTHVvcGFuUmVuZGVyZXIoXHJcbiAgICAgICAgICAgICAgICAgICAgY29udGFpbmVyLCBkYXRhLCB0YXJnZXRGaWxlLCAnJyxcclxuICAgICAgICAgICAgICAgICAgICAoKSA9PiB7IH0sXHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcyxcclxuICAgICAgICAgICAgICAgICAgICB0aGlzLnNldHRpbmdzLnNob3dUb3BNYXJrZXIsXHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5zZXR0aW5ncy5zaG93U2VjdG9yRGl2aWRlcnNcclxuICAgICAgICAgICAgICAgICk7XHJcbiAgICAgICAgICAgICAgICBsaW5rLnBhcmVudE5vZGU/LnJlcGxhY2VDaGlsZChjb250YWluZXIsIGxpbmspO1xyXG4gICAgICAgICAgICB9KTtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICBhc3luYyBsb2FkU2V0dGluZ3MoKSB7XHJcbiAgICAgICAgdGhpcy5zZXR0aW5ncyA9IE9iamVjdC5hc3NpZ24oe30sIERFRkFVTFRfU0VUVElOR1MsIGF3YWl0IHRoaXMubG9hZERhdGEoKSk7XHJcbiAgICB9XHJcblxyXG4gICAgYXN5bmMgc2F2ZVNldHRpbmdzKCkge1xyXG4gICAgICAgIGF3YWl0IHRoaXMuc2F2ZURhdGEodGhpcy5zZXR0aW5ncyk7XHJcbiAgICB9XHJcblxyXG4gICAgcmVmcmVzaEFsbFJlbmRlcmVycygpIHtcclxuICAgICAgICB0aGlzLmFjdGl2ZVJlbmRlcmVycy5mb3JFYWNoKHJlbmRlcmVyID0+IHtcclxuICAgICAgICAgICAgcmVuZGVyZXIuc2hvd1RvcE1hcmtlciA9IHRoaXMuc2V0dGluZ3Muc2hvd1RvcE1hcmtlcjtcclxuICAgICAgICAgICAgcmVuZGVyZXIuc2hvd1NlY3RvckRpdmlkZXJzID0gdGhpcy5zZXR0aW5ncy5zaG93U2VjdG9yRGl2aWRlcnM7XHJcbiAgICAgICAgICAgIHJlbmRlcmVyLmRyYXcoKTtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICBvbnVubG9hZCgpIHtcclxuICAgICAgICB0aGlzLmFjdGl2ZVJlbmRlcmVycy5mb3JFYWNoKHIgPT4gci5kZXN0cm95KCkpO1xyXG4gICAgICAgIHRoaXMuYWN0aXZlUmVuZGVyZXJzLmNsZWFyKCk7XHJcbiAgICB9XHJcbn0iLCAiZXhwb3J0IGludGVyZmFjZSBMdW9wYW5TZXR0aW5ncyB7XHJcbiAgICBzaG93VG9wTWFya2VyOiBib29sZWFuO1xyXG4gICAgc2hvd1NlY3RvckRpdmlkZXJzOiBib29sZWFuO1xyXG59XHJcblxyXG5leHBvcnQgY29uc3QgREVGQVVMVF9TRVRUSU5HUzogTHVvcGFuU2V0dGluZ3MgPSB7XHJcbiAgICBzaG93VG9wTWFya2VyOiB0cnVlLFxyXG4gICAgc2hvd1NlY3RvckRpdmlkZXJzOiB0cnVlXHJcbn07XHJcblxyXG5leHBvcnQgaW50ZXJmYWNlIEx1b3BhbkxheWVyIHtcclxuICAgIG5hbWU6IHN0cmluZztcclxuICAgIGl0ZW1zOiBzdHJpbmdbXTtcclxuICAgIGNvbG9yPzogc3RyaW5nO1xyXG4gICAgcmFkaXVzPzogbnVtYmVyO1xyXG4gICAgZm9udFNpemU/OiBudW1iZXI7XHJcbn1cclxuXHJcbmV4cG9ydCBpbnRlcmZhY2UgTHVvcGFuRGF0YSB7XHJcbiAgICBsYXllcnM6IEx1b3BhbkxheWVyW107XHJcbiAgICBjZW50ZXJUZXh0Pzogc3RyaW5nO1xyXG4gICAgYmFzZVJhZGl1cz86IG51bWJlcjtcclxuICAgIHJhZGl1c1N0ZXA/OiBudW1iZXI7XHJcbiAgICBfZm9ybWF0PzogJ3NpbXBsZScgfCAnanNvbic7XHJcbn1cclxuXHJcbmV4cG9ydCBjb25zdCBERUZBVUxUX0RBVEE6IEx1b3BhbkRhdGEgPSB7XHJcbiAgICBsYXllcnM6IFtcclxuICAgICAgICB7IG5hbWU6IFwiXHU0RTI0XHU0RUVBXCIsIGl0ZW1zOiBbXCJcdTk2MzRcIiwgXCJcdTk2MzNcIl0gfSxcclxuICAgICAgICB7IG5hbWU6IFwiXHU1NkRCXHU4QzYxXCIsIGl0ZW1zOiBbXCJcdTgwMDFcdTk2MzNcIiwgXCJcdTVDMTFcdTk2MzRcIiwgXCJcdTVDMTFcdTk2MzNcIiwgXCJcdTgwMDFcdTk2MzRcIl0gfSxcclxuICAgICAgICB7IG5hbWU6IFwiXHU1MTZCXHU1MzY2XCIsIGl0ZW1zOiBbXCJcdTI2MzBcIiwgXCJcdTI2MzRcIiwgXCJcdTI2MzVcIiwgXCJcdTI2MzZcIiwgXCJcdTI2MzdcIiwgXCJcdTI2MzNcIiwgXCJcdTI2MzJcIiwgXCJcdTI2MzFcIl0gfVxyXG4gICAgXSxcclxuICAgIGNlbnRlclRleHQ6IFwiXCIsXHJcbiAgICBiYXNlUmFkaXVzOiAxMDAsXHJcbiAgICByYWRpdXNTdGVwOiA0NSxcclxuICAgIF9mb3JtYXQ6ICdzaW1wbGUnXHJcbn07IiwgImltcG9ydCB7IEx1b3BhbkRhdGEsIERFRkFVTFRfREFUQSB9IGZyb20gJy4vdHlwZXMnO1xyXG5pbXBvcnQgeyBQbHVnaW4sIFRGaWxlIH0gZnJvbSAnb2JzaWRpYW4nO1xyXG5cclxuLy8gXHU3QjgwXHU1MzU1XHU2ODNDXHU1RjBGXHU4OUUzXHU2NzkwXHJcbmV4cG9ydCBmdW5jdGlvbiBwYXJzZVNpbXBsZUZvcm1hdChzb3VyY2U6IHN0cmluZyk6IEx1b3BhbkRhdGEgfCBudWxsIHtcclxuICAgIGNvbnN0IGxpbmVzID0gc291cmNlLnNwbGl0KC9cXHI/XFxuLyk7XHJcbiAgICBjb25zdCBsYXllcnMgPSBbXTtcclxuICAgIGNvbnN0IHJlZ2V4ID0gL15cXHMqKFtcXHB7TH1cXHB7Tn1dKylcXHMqOlxccypcXFsoLiopXFxdXFxzKiQvdTtcclxuICAgIGZvciAoY29uc3QgbGluZSBvZiBsaW5lcykge1xyXG4gICAgICAgIGNvbnN0IHRyaW1tZWQgPSBsaW5lLnRyaW0oKTtcclxuICAgICAgICBpZiAodHJpbW1lZCA9PT0gJycpIGNvbnRpbnVlO1xyXG4gICAgICAgIGNvbnN0IG1hdGNoID0gdHJpbW1lZC5tYXRjaChyZWdleCk7XHJcbiAgICAgICAgaWYgKCFtYXRjaCkgY29udGludWU7XHJcbiAgICAgICAgY29uc3QgbmFtZSA9IG1hdGNoWzFdO1xyXG4gICAgICAgIGNvbnN0IGl0ZW1zU3RyID0gbWF0Y2hbMl07XHJcbiAgICAgICAgY29uc3QgaXRlbXMgPSBpdGVtc1N0ci5zcGxpdCgnLCcpLm1hcChzID0+IHMudHJpbSgpKS5maWx0ZXIocyA9PiBzICE9PSAnJyk7XHJcbiAgICAgICAgaWYgKGl0ZW1zLmxlbmd0aCA+IDApIHtcclxuICAgICAgICAgICAgbGF5ZXJzLnB1c2goeyBuYW1lLCBpdGVtcyB9KTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcbiAgICBpZiAobGF5ZXJzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XHJcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX0RBVEEsIGxheWVycywgX2Zvcm1hdDogJ3NpbXBsZScgfTtcclxufVxyXG5cclxuLy8gSlNPTlx1NjgzQ1x1NUYwRlx1ODlFM1x1Njc5MFxyXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VKU09ORm9ybWF0KHNvdXJjZTogc3RyaW5nKTogTHVvcGFuRGF0YSB8IG51bGwge1xyXG4gICAgdHJ5IHtcclxuICAgICAgICBjb25zdCBkYXRhID0gSlNPTi5wYXJzZShzb3VyY2UudHJpbSgpKTtcclxuICAgICAgICBpZiAoIWRhdGEubGF5ZXJzIHx8ICFBcnJheS5pc0FycmF5KGRhdGEubGF5ZXJzKSkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9EQVRBLCAuLi5kYXRhLCBfZm9ybWF0OiAnanNvbicgfTtcclxuICAgIH0gY2F0Y2gge1xyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfVxyXG59XHJcblxyXG4vLyBcdTgxRUFcdTUyQThcdTUyMjRcdTY1QURcdTY4M0NcdTVGMEZcdTg5RTNcdTY3OTBcclxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlTHVvcGFuQ29kZShzb3VyY2U6IHN0cmluZyk6IEx1b3BhbkRhdGEgfCBudWxsIHtcclxuICAgIGNvbnN0IHRyaW1tZWQgPSBzb3VyY2UudHJpbSgpO1xyXG4gICAgaWYgKHRyaW1tZWQuc3RhcnRzV2l0aCgneycpKSB7XHJcbiAgICAgICAgcmV0dXJuIHBhcnNlSlNPTkZvcm1hdCh0cmltbWVkKTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgICAgcmV0dXJuIHBhcnNlU2ltcGxlRm9ybWF0KHRyaW1tZWQpO1xyXG4gICAgfVxyXG59XHJcblxyXG4vLyBcdTVFOEZcdTUyMTdcdTUzMTZcdUZGMDhcdThGOTNcdTUxRkFcdTdCODBcdTUzNTVcdTYyMTZKU09OXHU2ODNDXHU1RjBGXHVGRjA5XHJcbmV4cG9ydCBmdW5jdGlvbiBzZXJpYWxpemVMdW9wYW5EYXRhKGRhdGE6IEx1b3BhbkRhdGEsIGZvcm1hdDogJ3NpbXBsZScgfCAnanNvbicgPSBkYXRhLl9mb3JtYXQgfHwgJ2pzb24nKTogc3RyaW5nIHtcclxuICAgIGlmIChmb3JtYXQgPT09ICdzaW1wbGUnKSB7XHJcbiAgICAgICAgY29uc3QgbGluZXMgPSBkYXRhLmxheWVycy5tYXAobGF5ZXIgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCBpdGVtc1N0ciA9IGxheWVyLml0ZW1zLmpvaW4oJywgJyk7XHJcbiAgICAgICAgICAgIHJldHVybiBgJHtsYXllci5uYW1lfTogWyR7aXRlbXNTdHJ9XWA7XHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgcmV0dXJuIGxpbmVzLmpvaW4oJ1xcbicpO1xyXG4gICAgfSBlbHNlIHtcclxuICAgICAgICBjb25zdCBvdXRwdXQgPSB7XHJcbiAgICAgICAgICAgIGxheWVyczogZGF0YS5sYXllcnMsXHJcbiAgICAgICAgICAgIGNlbnRlclRleHQ6IGRhdGEuY2VudGVyVGV4dCxcclxuICAgICAgICAgICAgYmFzZVJhZGl1czogZGF0YS5iYXNlUmFkaXVzLFxyXG4gICAgICAgICAgICByYWRpdXNTdGVwOiBkYXRhLnJhZGl1c1N0ZXBcclxuICAgICAgICB9O1xyXG4gICAgICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShvdXRwdXQsIG51bGwsIDIpO1xyXG4gICAgfVxyXG59XHJcblxyXG4vLyBcdTY2RjRcdTY1QjBcdTdCMTRcdThCQjBcdTRFMkRcdTc2ODRcdTRFRTNcdTc4MDFcdTU3NTdcdTUxODVcdTVCQjlcclxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHVwZGF0ZUNvZGVCbG9jayhmaWxlOiBURmlsZSwgb2xkU291cmNlOiBzdHJpbmcsIG5ld0RhdGE6IEx1b3BhbkRhdGEsIHBsdWdpbjogUGx1Z2luKSB7XHJcbiAgICBjb25zdCBmb3JtYXQgPSBuZXdEYXRhLl9mb3JtYXQgfHwgJ2pzb24nO1xyXG4gICAgY29uc3QgbmV3U291cmNlID0gc2VyaWFsaXplTHVvcGFuRGF0YShuZXdEYXRhLCBmb3JtYXQpO1xyXG4gICAgY29uc3QgY29udGVudCA9IGF3YWl0IHBsdWdpbi5hcHAudmF1bHQucmVhZChmaWxlKTtcclxuICAgIGNvbnN0IHVwZGF0ZWQgPSBjb250ZW50LnJlcGxhY2UoYFxcYFxcYFxcYGx1b3BhblxcbiR7b2xkU291cmNlfVxcblxcYFxcYFxcYGAsIGBcXGBcXGBcXGBsdW9wYW5cXG4ke25ld1NvdXJjZX1cXG5cXGBcXGBcXGBgKTtcclxuICAgIGlmICh1cGRhdGVkICE9PSBjb250ZW50KSB7XHJcbiAgICAgICAgYXdhaXQgcGx1Z2luLmFwcC52YXVsdC5tb2RpZnkoZmlsZSwgdXBkYXRlZCk7XHJcbiAgICB9XHJcbn1cclxuXHJcbi8vIFx1NjhDMFx1NjdFNVx1NjYyRlx1NTQyNlx1NEUzQVx1N0Y1N1x1NzZEOFx1N0IxNFx1OEJCMFx1RkYwOFx1OTAxQVx1OEZDN2Zyb250bWF0dGVyXHVGRjA5XHJcbmV4cG9ydCBmdW5jdGlvbiBpc0x1b3Bhbk5vdGUoZmlsZTogVEZpbGUsIHBsdWdpbjogUGx1Z2luKTogYm9vbGVhbiB7XHJcbiAgICBjb25zdCBjYWNoZSA9IHBsdWdpbi5hcHAubWV0YWRhdGFDYWNoZS5nZXRGaWxlQ2FjaGUoZmlsZSk7XHJcbiAgICBjb25zdCBmbSA9IGNhY2hlPy5mcm9udG1hdHRlcjtcclxuICAgIGlmICghZm0pIHJldHVybiBmYWxzZTtcclxuICAgIHJldHVybiBmbVsndHlwZSddID09PSAnbHVvcGFuJyB8fCBmbVsnXHU2ODNDXHU1RjBGJ10gPT09ICdsdW9wYW4nO1xyXG59XHJcblxyXG4vLyBcdTRFQ0Vmcm9udG1hdHRlclx1ODlFM1x1Njc5MFx1N0Y1N1x1NzZEOFx1NjU3MFx1NjM2RVxyXG5leHBvcnQgZnVuY3Rpb24gZXh0cmFjdEZyb21Gcm9udG1hdHRlcihmcm9udG1hdHRlcjogYW55KTogTHVvcGFuRGF0YSB8IG51bGwge1xyXG4gICAgY29uc3QgbGF5ZXJOYW1lcyA9IFtcIlx1NEUyNFx1NEVFQVwiLCBcIlx1NTZEQlx1OEM2MVwiLCBcIlx1NEU5NFx1ODg0Q1wiLCBcIlx1NTE2Qlx1NTM2NlwiLCBcIlx1NTkyOVx1NUU3MlwiLCBcIlx1NTczMFx1NjUyRlwiLCBcIlx1ODI4Mlx1NkMxNFwiLCBcIlx1NTE2RFx1NTM0MVx1NTZEQlx1NTM2NlwiXTtcclxuICAgIGNvbnN0IGxheWVycyA9IFtdO1xyXG4gICAgZm9yIChjb25zdCBuYW1lIG9mIGxheWVyTmFtZXMpIHtcclxuICAgICAgICBjb25zdCBpdGVtcyA9IGZyb250bWF0dGVyW25hbWVdO1xyXG4gICAgICAgIGlmIChBcnJheS5pc0FycmF5KGl0ZW1zKSAmJiBpdGVtcy5sZW5ndGggPiAwKSB7XHJcbiAgICAgICAgICAgIGxheWVycy5wdXNoKHsgbmFtZSwgaXRlbXM6IGl0ZW1zLm1hcChTdHJpbmcpIH0pO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuICAgIGlmIChsYXllcnMubGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcclxuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfREFUQSwgbGF5ZXJzLCBfZm9ybWF0OiAnc2ltcGxlJyB9O1xyXG59IiwgIi8vIFx1NTZGRVx1NUM0Mlx1OUVEOFx1OEJBNFx1OTg5Q1x1ODI3MlxyXG5leHBvcnQgY29uc3QgTEFZRVJfQ09MT1JTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG4gICAgXCJcdTRFMjRcdTRFRUFcIjogXCIjRkZEOTY2XCIsIFwiXHU1NkRCXHU4QzYxXCI6IFwiI0ZGQjM0N1wiLCBcIlx1NEU5NFx1ODg0Q1wiOiBcIiNBNUQ2QTVcIixcclxuICAgIFwiXHU1MTZCXHU1MzY2XCI6IFwiIzdGQjRGRlwiLCBcIlx1NTkyOVx1NUU3MlwiOiBcIiNDQzk5RkZcIiwgXCJcdTU3MzBcdTY1MkZcIjogXCIjOTlDQ0ZGXCIsXHJcbiAgICBcIlx1ODI4Mlx1NkMxNFwiOiBcIiM2NkNDQ0NcIiwgXCIyNFx1ODI4Mlx1NkMxNFwiOiBcIiM2NkNDQ0NcIiwgXCJcdTUxNkRcdTUzNDFcdTU2REJcdTUzNjZcIjogXCIjRkZBMDdBXCJcclxufTsiLCAiaW1wb3J0IHsgQXBwLCBNb2RhbCB9IGZyb20gJ29ic2lkaWFuJztcclxuXHJcbmV4cG9ydCBjbGFzcyBFZGl0VGV4dE1vZGFsIGV4dGVuZHMgTW9kYWwge1xyXG4gICAgcHJpdmF0ZSBjdXJyZW50OiBzdHJpbmc7XHJcbiAgICBwcml2YXRlIHJlc29sdmU6ICh2YWx1ZTogc3RyaW5nIHwgbnVsbCkgPT4gdm9pZDtcclxuICAgIHByaXZhdGUgaW5wdXRFbCE6IEhUTUxJbnB1dEVsZW1lbnQ7XHJcblxyXG4gICAgY29uc3RydWN0b3IoYXBwOiBBcHAsIGN1cnJlbnQ6IHN0cmluZywgcmVzb2x2ZTogKHZhbHVlOiBzdHJpbmcgfCBudWxsKSA9PiB2b2lkKSB7XHJcbiAgICAgICAgc3VwZXIoYXBwKTtcclxuICAgICAgICB0aGlzLmN1cnJlbnQgPSBjdXJyZW50O1xyXG4gICAgICAgIHRoaXMucmVzb2x2ZSA9IHJlc29sdmU7XHJcbiAgICB9XHJcblxyXG4gICAgb25PcGVuKCkge1xyXG4gICAgICAgIGNvbnN0IHsgY29udGVudEVsIH0gPSB0aGlzO1xyXG4gICAgICAgIGNvbnRlbnRFbC5jcmVhdGVFbCgnaDMnLCB7IHRleHQ6ICdcdTdGMTZcdThGOTFcdTdGNTdcdTc2RDhcdTY1ODdcdTVCNTcnIH0pO1xyXG4gICAgICAgIHRoaXMuaW5wdXRFbCA9IGNvbnRlbnRFbC5jcmVhdGVFbCgnaW5wdXQnLCB7IHZhbHVlOiB0aGlzLmN1cnJlbnQgfSk7XHJcbiAgICAgICAgdGhpcy5pbnB1dEVsLnN0eWxlLndpZHRoID0gJzEwMCUnO1xyXG4gICAgICAgIGNvbnN0IGJ1dHRvbkRpdiA9IGNvbnRlbnRFbC5jcmVhdGVEaXYoeyBjbHM6ICdtb2RhbC1idXR0b24tY29udGFpbmVyJyB9KTtcclxuICAgICAgICBjb25zdCBzYXZlQnRuID0gYnV0dG9uRGl2LmNyZWF0ZUVsKCdidXR0b24nLCB7IHRleHQ6ICdcdTRGRERcdTVCNTgnIH0pO1xyXG4gICAgICAgIHNhdmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMucmVzb2x2ZSh0aGlzLmlucHV0RWwudmFsdWUpO1xyXG4gICAgICAgICAgICB0aGlzLmNsb3NlKCk7XHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgY29uc3QgY2FuY2VsQnRuID0gYnV0dG9uRGl2LmNyZWF0ZUVsKCdidXR0b24nLCB7IHRleHQ6ICdcdTUzRDZcdTZEODgnIH0pO1xyXG4gICAgICAgIGNhbmNlbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcclxuICAgICAgICAgICAgdGhpcy5yZXNvbHZlKG51bGwpO1xyXG4gICAgICAgICAgICB0aGlzLmNsb3NlKCk7XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgb25DbG9zZSgpIHtcclxuICAgICAgICB0aGlzLmNvbnRlbnRFbC5lbXB0eSgpO1xyXG4gICAgfVxyXG59XHJcblxyXG5leHBvcnQgY2xhc3MgSW5wdXRNb2RhbCBleHRlbmRzIE1vZGFsIHtcclxuICAgIHByaXZhdGUgcHJvbXB0OiBzdHJpbmc7XHJcbiAgICBwcml2YXRlIGRlZmF1bHRWYWx1ZTogc3RyaW5nO1xyXG4gICAgcHJpdmF0ZSByZXNvbHZlOiAodmFsdWU6IHN0cmluZyB8IG51bGwpID0+IHZvaWQ7XHJcbiAgICBwcml2YXRlIGlucHV0RWwhOiBIVE1MSW5wdXRFbGVtZW50O1xyXG5cclxuICAgIGNvbnN0cnVjdG9yKGFwcDogQXBwLCBwcm9tcHQ6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBzdHJpbmcsIHJlc29sdmU6ICh2YWx1ZTogc3RyaW5nIHwgbnVsbCkgPT4gdm9pZCkge1xyXG4gICAgICAgIHN1cGVyKGFwcCk7XHJcbiAgICAgICAgdGhpcy5wcm9tcHQgPSBwcm9tcHQ7XHJcbiAgICAgICAgdGhpcy5kZWZhdWx0VmFsdWUgPSBkZWZhdWx0VmFsdWU7XHJcbiAgICAgICAgdGhpcy5yZXNvbHZlID0gcmVzb2x2ZTtcclxuICAgIH1cclxuXHJcbiAgICBvbk9wZW4oKSB7XHJcbiAgICAgICAgY29uc3QgeyBjb250ZW50RWwgfSA9IHRoaXM7XHJcbiAgICAgICAgY29udGVudEVsLmNyZWF0ZUVsKCdoMycsIHsgdGV4dDogdGhpcy5wcm9tcHQgfSk7XHJcbiAgICAgICAgdGhpcy5pbnB1dEVsID0gY29udGVudEVsLmNyZWF0ZUVsKCdpbnB1dCcsIHsgdHlwZTogJ3RleHQnLCB2YWx1ZTogdGhpcy5kZWZhdWx0VmFsdWUgfSk7XHJcbiAgICAgICAgdGhpcy5pbnB1dEVsLnN0eWxlLndpZHRoID0gJzEwMCUnO1xyXG4gICAgICAgIGNvbnN0IGJ1dHRvbkRpdiA9IGNvbnRlbnRFbC5jcmVhdGVEaXYoeyBzdHlsZTogJ21hcmdpbi10b3A6IDFlbTsgZGlzcGxheTogZmxleDsgZ2FwOiAxZW07JyB9KTtcclxuICAgICAgICBjb25zdCBva0J0biA9IGJ1dHRvbkRpdi5jcmVhdGVFbCgnYnV0dG9uJywgeyB0ZXh0OiAnXHU3ODZFXHU1QjlBJyB9KTtcclxuICAgICAgICBva0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcclxuICAgICAgICAgICAgdGhpcy5yZXNvbHZlKHRoaXMuaW5wdXRFbC52YWx1ZSk7XHJcbiAgICAgICAgICAgIHRoaXMuY2xvc2UoKTtcclxuICAgICAgICB9KTtcclxuICAgICAgICBjb25zdCBjYW5jZWxCdG4gPSBidXR0b25EaXYuY3JlYXRlRWwoJ2J1dHRvbicsIHsgdGV4dDogJ1x1NTNENlx1NkQ4OCcgfSk7XHJcbiAgICAgICAgY2FuY2VsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xyXG4gICAgICAgICAgICB0aGlzLnJlc29sdmUobnVsbCk7XHJcbiAgICAgICAgICAgIHRoaXMuY2xvc2UoKTtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICBvbkNsb3NlKCkgeyB0aGlzLmNvbnRlbnRFbC5lbXB0eSgpOyB9XHJcbn0iLCAiaW1wb3J0IHsgTHVvcGFuRGF0YSwgTHVvcGFuTGF5ZXIgfSBmcm9tICcuL3R5cGVzJztcclxuaW1wb3J0IHsgTEFZRVJfQ09MT1JTIH0gZnJvbSAnLi9jb25zdGFudHMnO1xyXG5pbXBvcnQgeyB1cGRhdGVDb2RlQmxvY2ssIHNlcmlhbGl6ZUx1b3BhbkRhdGEgfSBmcm9tICcuL3BhcnNlcic7XHJcbmltcG9ydCB7IEVkaXRUZXh0TW9kYWwgfSBmcm9tICcuL21vZGFscyc7XHJcbmltcG9ydCB7IFBsdWdpbiwgVEZpbGUsIE5vdGljZSB9IGZyb20gJ29ic2lkaWFuJztcclxuaW1wb3J0IHsgQmFzZVJvdGF0YWJsZUNhbnZhcyB9IGZyb20gJy4vYmFzZS1yZW5kZXJlcic7XHJcblxyXG5leHBvcnQgY2xhc3MgTHVvcGFuUmVuZGVyZXIgZXh0ZW5kcyBCYXNlUm90YXRhYmxlQ2FudmFzIHtcclxuICAgIHByaXZhdGUgZGF0YTogTHVvcGFuRGF0YTtcclxuICAgIHByaXZhdGUgbGF5ZXJzITogKEx1b3BhbkxheWVyICYgeyByYWRpdXM6IG51bWJlcjsgZm9udFNpemU6IG51bWJlcjsgY29sb3I6IHN0cmluZyB9KVtdO1xyXG4gICAgcHJpdmF0ZSB0ZXh0Wm9uZXM6IHtcclxuICAgICAgICB4OiBudW1iZXI7IHk6IG51bWJlcjsgbGF5ZXJJZHg6IG51bWJlcjsgaXRlbUlkeDogbnVtYmVyOyB0ZXh0OiBzdHJpbmc7IGxpbms/OiBzdHJpbmc7XHJcbiAgICB9W10gPSBbXTtcclxuICAgIHByaXZhdGUgZmlsZTogVEZpbGU7XHJcbiAgICBwcml2YXRlIG9sZFNvdXJjZTogc3RyaW5nO1xyXG4gICAgcHJpdmF0ZSBwbHVnaW46IFBsdWdpbjtcclxuICAgIHByaXZhdGUgb25EYXRhQ2hhbmdlOiAobmV3RGF0YTogTHVvcGFuRGF0YSkgPT4gdm9pZDtcclxuXHJcbiAgICBwdWJsaWMgc2hvd1RvcE1hcmtlcjogYm9vbGVhbjtcclxuICAgIHB1YmxpYyBzaG93U2VjdG9yRGl2aWRlcnM6IGJvb2xlYW47XHJcblxyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgY29udGFpbmVyOiBIVE1MRWxlbWVudCxcclxuICAgICAgICBkYXRhOiBMdW9wYW5EYXRhLFxyXG4gICAgICAgIGZpbGU6IFRGaWxlLFxyXG4gICAgICAgIG9sZFNvdXJjZTogc3RyaW5nLFxyXG4gICAgICAgIG9uRGF0YUNoYW5nZTogKG5ld0RhdGE6IEx1b3BhbkRhdGEpID0+IHZvaWQsXHJcbiAgICAgICAgcGx1Z2luOiBQbHVnaW4sXHJcbiAgICAgICAgc2hvd1RvcE1hcmtlcjogYm9vbGVhbixcclxuICAgICAgICBzaG93U2VjdG9yRGl2aWRlcnM6IGJvb2xlYW5cclxuICAgICkge1xyXG4gICAgICAgIHN1cGVyKGNvbnRhaW5lcik7XHJcbiAgICAgICAgdGhpcy5kYXRhID0gZGF0YTtcclxuICAgICAgICB0aGlzLmZpbGUgPSBmaWxlO1xyXG4gICAgICAgIHRoaXMub2xkU291cmNlID0gb2xkU291cmNlO1xyXG4gICAgICAgIHRoaXMub25EYXRhQ2hhbmdlID0gb25EYXRhQ2hhbmdlO1xyXG4gICAgICAgIHRoaXMucGx1Z2luID0gcGx1Z2luO1xyXG4gICAgICAgIHRoaXMuc2hvd1RvcE1hcmtlciA9IHNob3dUb3BNYXJrZXI7XHJcbiAgICAgICAgdGhpcy5zaG93U2VjdG9yRGl2aWRlcnMgPSBzaG93U2VjdG9yRGl2aWRlcnM7XHJcbiAgICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XHJcbiAgICAgICAgdGhpcy5pbml0Q2FudmFzKCdsdW9wYW4tY29udGFpbmVyJyk7XHJcbiAgICAgICAgdGhpcy5iaW5kRXZlbnRzKCk7XHJcbiAgICAgICAgLy8gXHU5ODlEXHU1OTE2XHU3RUQxXHU1QjlBIEN0cmwrXHU1MzU1XHU1MUZCXHU4REYzXHU4RjZDXHJcbiAgICAgICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB0aGlzLm9uQ2xpY2suYmluZCh0aGlzKSk7XHJcbiAgICAgICAgdGhpcy5kcmF3KCk7XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCkge1xyXG4gICAgICAgIGNvbnN0IGJhc2UgPSB0aGlzLmRhdGEuYmFzZVJhZGl1cyB8fCAxMDA7XHJcbiAgICAgICAgY29uc3Qgc3RlcCA9IHRoaXMuZGF0YS5yYWRpdXNTdGVwIHx8IDQ1O1xyXG4gICAgICAgIHRoaXMubGF5ZXJzID0gdGhpcy5kYXRhLmxheWVycy5tYXAoKGxheWVyLCBpZHgpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgcmFkaXVzID0gYmFzZSArIGlkeCAqIHN0ZXA7XHJcbiAgICAgICAgICAgIGNvbnN0IGZvbnRTaXplID0gbGF5ZXIuZm9udFNpemUgfHxcclxuICAgICAgICAgICAgICAgIChsYXllci5pdGVtcy5sZW5ndGggPiAxNiA/IDE2IDogbGF5ZXIuaXRlbXMubGVuZ3RoID4gOCA/IDIwIDogMjQpO1xyXG4gICAgICAgICAgICBjb25zdCBjb2xvciA9IGxheWVyLmNvbG9yIHx8IExBWUVSX0NPTE9SU1tsYXllci5uYW1lXSB8fCAnI0NDQ0NDQyc7XHJcbiAgICAgICAgICAgIHJldHVybiB7IC4uLmxheWVyLCByYWRpdXMsIGZvbnRTaXplLCBjb2xvciB9O1xyXG4gICAgICAgIH0pO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFx1NjgzOVx1NjM2RVx1NTM0QVx1NUY4NFx1ODNCN1x1NTNENlx1NUM0Mlx1N0QyMlx1NUYxNVxyXG4gICAgcHJpdmF0ZSBnZXRMYXllckluZGV4KHJhZGl1czogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XHJcbiAgICAgICAgZm9yIChsZXQgbGkgPSAwOyBsaSA8IHRoaXMubGF5ZXJzLmxlbmd0aDsgbGkrKykge1xyXG4gICAgICAgICAgICBjb25zdCBpbm5lciA9IGxpID09PSAwID8gNzAgOiB0aGlzLmxheWVyc1tsaSAtIDFdLnJhZGl1cztcclxuICAgICAgICAgICAgY29uc3Qgb3V0ZXIgPSB0aGlzLmxheWVyc1tsaV0ucmFkaXVzO1xyXG4gICAgICAgICAgICBpZiAocmFkaXVzID49IGlubmVyICYmIHJhZGl1cyA8PSBvdXRlcikgcmV0dXJuIGxpO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvLyBTaGlmdCtcdTYyRDZcdTYyRkRcdTVGMDBcdTU5Q0JcclxuICAgIHByb3RlY3RlZCBoYW5kbGVTaGlmdERyYWdTdGFydChhbmdsZTogbnVtYmVyLCByYWRpdXM6IG51bWJlciwgZTogTW91c2VFdmVudCk6IGJvb2xlYW4ge1xyXG4gICAgICAgIGNvbnN0IGxpID0gdGhpcy5nZXRMYXllckluZGV4KHJhZGl1cyk7XHJcbiAgICAgICAgaWYgKGxpICE9PSBudWxsKSB7XHJcbiAgICAgICAgICAgIHRoaXMucm90YXRpbmdEZXB0aE9ySWR4ID0gbGk7XHJcbiAgICAgICAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gZmFsc2U7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gU2hpZnQrXHU2MkQ2XHU2MkZEXHU3OUZCXHU1MkE4XHJcbiAgICBwcm90ZWN0ZWQgaGFuZGxlU2hpZnREcmFnTW92ZShhbmdsZTogbnVtYmVyLCBlOiBNb3VzZUV2ZW50KTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgbGkgPSB0aGlzLnJvdGF0aW5nRGVwdGhPcklkeDtcclxuICAgICAgICBjb25zdCBjdXJyZW50T2Zmc2V0ID0gdGhpcy5sYXllclJvdGF0aW9ucy5nZXQobGkpIHx8IDA7XHJcbiAgICAgICAgY29uc3QgZGVsdGEgPSBhbmdsZSAtIHRoaXMubGFzdE1vdXNlQW5nbGU7XHJcbiAgICAgICAgdGhpcy5sYXllclJvdGF0aW9ucy5zZXQobGksIGN1cnJlbnRPZmZzZXQgKyBkZWx0YSk7XHJcbiAgICAgICAgdGhpcy5kcmF3KCk7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gU2hpZnQrXHU2MkQ2XHU2MkZEXHU3RUQzXHU2NzVGXHVGRjFBXHU1RkFBXHU3M0FGXHU3OUZCXHU0RjREXHU1RTc2XHU0RkREXHU1QjU4XHJcbiAgICBwcm90ZWN0ZWQgYXN5bmMgaGFuZGxlU2hpZnREcmFnRW5kKCk6IFByb21pc2U8dm9pZD4ge1xyXG4gICAgICAgIGNvbnN0IGxpID0gdGhpcy5yb3RhdGluZ0RlcHRoT3JJZHg7XHJcbiAgICAgICAgY29uc3QgbGF5ZXIgPSB0aGlzLmxheWVyc1tsaV07XHJcbiAgICAgICAgY29uc3QgaXRlbXMgPSBsYXllci5pdGVtcztcclxuICAgICAgICBpZiAoaXRlbXMubGVuZ3RoID4gMSkge1xyXG4gICAgICAgICAgICBjb25zdCBhbmdsZVBlckl0ZW0gPSAoMiAqIE1hdGguUEkpIC8gaXRlbXMubGVuZ3RoO1xyXG4gICAgICAgICAgICBjb25zdCBvZmZzZXQgPSB0aGlzLmxheWVyUm90YXRpb25zLmdldChsaSkgfHwgMDtcclxuICAgICAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLnJvdW5kKG9mZnNldCAvIGFuZ2xlUGVySXRlbSk7XHJcbiAgICAgICAgICAgIGlmIChzdGVwcyAhPT0gMCkge1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgbm9ybWFsaXplZFN0ZXBzID0gKChzdGVwcyAlIGl0ZW1zLmxlbmd0aCkgKyBpdGVtcy5sZW5ndGgpICUgaXRlbXMubGVuZ3RoO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgbW92ZWQgPSBpdGVtcy5zcGxpY2UoMCwgbm9ybWFsaXplZFN0ZXBzKTtcclxuICAgICAgICAgICAgICAgIGl0ZW1zLnB1c2goLi4ubW92ZWQpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5sYXllclJvdGF0aW9ucy5zZXQobGksIG9mZnNldCAtIHN0ZXBzICogYW5nbGVQZXJJdGVtKTtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHVwZGF0ZUNvZGVCbG9jayh0aGlzLmZpbGUsIHRoaXMub2xkU291cmNlLCB0aGlzLmRhdGEsIHRoaXMucGx1Z2luKTtcclxuICAgICAgICAgICAgICAgIHRoaXMub2xkU291cmNlID0gc2VyaWFsaXplTHVvcGFuRGF0YSh0aGlzLmRhdGEsIHRoaXMuZGF0YS5fZm9ybWF0KTtcclxuICAgICAgICAgICAgICAgIHRoaXMuZHJhdygpO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG4gICAgICAgIHRoaXMucm90YXRpbmdEZXB0aE9ySWR4ID0gLTE7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gXHU3RUQ4XHU1MjM2XHU3RjU3XHU3NkQ4XHJcbiAgICBwdWJsaWMgZHJhdygpIHtcclxuICAgICAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XHJcbiAgICAgICAgdGhpcy5jdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcclxuICAgICAgICB0aGlzLmN0eC5maWxsU3R5bGUgPSAnIzFlMWUyZic7XHJcbiAgICAgICAgdGhpcy5jdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xyXG5cclxuICAgICAgICB0aGlzLmN0eC5zYXZlKCk7XHJcbiAgICAgICAgdGhpcy5jdHgudHJhbnNsYXRlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKTtcclxuICAgICAgICB0aGlzLmN0eC5yb3RhdGUodGhpcy5yb3RhdGlvbik7XHJcbiAgICAgICAgdGhpcy5jdHgudHJhbnNsYXRlKC10aGlzLmNlbnRlclgsIC10aGlzLmNlbnRlclkpO1xyXG5cclxuICAgICAgICB0aGlzLnRleHRab25lcyA9IFtdO1xyXG5cclxuICAgICAgICAvLyBcdTYyNDdcdTUzM0FcdTUyMDZcdTUyNzJcdTdFQkZcclxuICAgICAgICBpZiAodGhpcy5zaG93U2VjdG9yRGl2aWRlcnMpIHtcclxuICAgICAgICAgICAgZm9yIChsZXQgbGkgPSAwOyBsaSA8IHRoaXMubGF5ZXJzLmxlbmd0aDsgbGkrKykge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgbGF5ZXIgPSB0aGlzLmxheWVyc1tsaV07XHJcbiAgICAgICAgICAgICAgICBjb25zdCBjb3VudCA9IGxheWVyLml0ZW1zLmxlbmd0aDtcclxuICAgICAgICAgICAgICAgIGlmIChjb3VudCA9PT0gMCkgY29udGludWU7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBhbmdsZVN0ZXAgPSAzNjAgLyBjb3VudDtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGxheWVyT2Zmc2V0ID0gdGhpcy5sYXllclJvdGF0aW9ucy5nZXQobGkpIHx8IDA7XHJcbiAgICAgICAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBhbmcgPSBpICogYW5nbGVTdGVwICsgKGxheWVyT2Zmc2V0ICogMTgwKSAvIE1hdGguUEk7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgcmFkID0gKGFuZyAqIE1hdGguUEkpIC8gMTgwO1xyXG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHN0YXJ0UmFkaXVzID0gbGF5ZXIucmFkaXVzIC0gMTA7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZW5kUmFkaXVzID0gbGF5ZXIucmFkaXVzICsgNTtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCB4MSA9IHRoaXMuY2VudGVyWCArIHN0YXJ0UmFkaXVzICogTWF0aC5jb3MocmFkKTtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCB5MSA9IHRoaXMuY2VudGVyWSArIHN0YXJ0UmFkaXVzICogTWF0aC5zaW4ocmFkKTtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCB4MiA9IHRoaXMuY2VudGVyWCArIGVuZFJhZGl1cyAqIE1hdGguY29zKHJhZCk7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgeTIgPSB0aGlzLmNlbnRlclkgKyBlbmRSYWRpdXMgKiBNYXRoLnNpbihyYWQpO1xyXG4gICAgICAgICAgICAgICAgICAgIHRoaXMuY3R4LmJlZ2luUGF0aCgpO1xyXG4gICAgICAgICAgICAgICAgICAgIHRoaXMuY3R4Lm1vdmVUbyh4MSwgeTEpO1xyXG4gICAgICAgICAgICAgICAgICAgIHRoaXMuY3R4LmxpbmVUbyh4MiwgeTIpO1xyXG4gICAgICAgICAgICAgICAgICAgIHRoaXMuY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTUwLCAxNTAsIDE1MCwgMC4zKSc7XHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5jdHgubGluZVdpZHRoID0gMC41O1xyXG4gICAgICAgICAgICAgICAgICAgIHRoaXMuY3R4LnN0cm9rZSgpO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBcdTU2RkVcdTVDNDJcdTY1ODdcdTVCNTdcdTU0OENcdTUyM0JcdTVFQTZcclxuICAgICAgICBmb3IgKGxldCBsaSA9IDA7IGxpIDwgdGhpcy5sYXllcnMubGVuZ3RoOyBsaSsrKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGxheWVyID0gdGhpcy5sYXllcnNbbGldO1xyXG4gICAgICAgICAgICBjb25zdCBpdGVtcyA9IGxheWVyLml0ZW1zO1xyXG4gICAgICAgICAgICBjb25zdCBjb3VudCA9IGl0ZW1zLmxlbmd0aDtcclxuICAgICAgICAgICAgaWYgKGNvdW50ID09PSAwKSBjb250aW51ZTtcclxuICAgICAgICAgICAgY29uc3QgYW5nbGVTdGVwID0gMzYwIC8gY291bnQ7XHJcbiAgICAgICAgICAgIGNvbnN0IGxheWVyT2Zmc2V0ID0gdGhpcy5sYXllclJvdGF0aW9ucy5nZXQobGkpIHx8IDA7XHJcblxyXG4gICAgICAgICAgICAvLyBcdTc3RURcdTUyM0JcdTVFQTZcdTdFQkZcclxuICAgICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBhbmcgPSBpICogYW5nbGVTdGVwICsgKGxheWVyT2Zmc2V0ICogMTgwKSAvIE1hdGguUEk7XHJcbiAgICAgICAgICAgICAgICBjb25zdCByYWQgPSAoYW5nICogTWF0aC5QSSkgLyAxODA7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB4MSA9IHRoaXMuY2VudGVyWCArIChsYXllci5yYWRpdXMgLSA4KSAqIE1hdGguY29zKHJhZCk7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB5MSA9IHRoaXMuY2VudGVyWSArIChsYXllci5yYWRpdXMgLSA4KSAqIE1hdGguc2luKHJhZCk7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB4MiA9IHRoaXMuY2VudGVyWCArIChsYXllci5yYWRpdXMgKyA0KSAqIE1hdGguY29zKHJhZCk7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB5MiA9IHRoaXMuY2VudGVyWSArIChsYXllci5yYWRpdXMgKyA0KSAqIE1hdGguc2luKHJhZCk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5iZWdpblBhdGgoKTtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4Lm1vdmVUbyh4MSwgeTEpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHgubGluZVRvKHgyLCB5Mik7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5zdHJva2VTdHlsZSA9ICcjYWFhJztcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LmxpbmVXaWR0aCA9IDE7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5zdHJva2UoKTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gXHU2NTg3XHU1QjU3XHJcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xyXG4gICAgICAgICAgICAgICAgbGV0IHRleHQgPSBpdGVtc1tpXTtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGxpbmtNYXRjaCA9IHRleHQubWF0Y2goL1xcW1xcWyhbXlxcXV0rKVxcXVxcXS8pO1xyXG4gICAgICAgICAgICAgICAgbGV0IGRpc3BsYXlUZXh0ID0gdGV4dDtcclxuICAgICAgICAgICAgICAgIGxldCBsaW5rVGFyZ2V0ID0gbnVsbDtcclxuICAgICAgICAgICAgICAgIGlmIChsaW5rTWF0Y2gpIHtcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5VGV4dCA9IGxpbmtNYXRjaFsxXTtcclxuICAgICAgICAgICAgICAgICAgICBsaW5rVGFyZ2V0ID0gbGlua01hdGNoWzFdO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgY29uc3QgYW5nID0gaSAqIGFuZ2xlU3RlcCArIChsYXllck9mZnNldCAqIDE4MCkgLyBNYXRoLlBJO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgcmFkID0gKGFuZyAqIE1hdGguUEkpIC8gMTgwO1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgd29ybGRYID0gdGhpcy5jZW50ZXJYICsgbGF5ZXIucmFkaXVzICogTWF0aC5jb3MocmFkKTtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHdvcmxkWSA9IHRoaXMuY2VudGVyWSArIGxheWVyLnJhZGl1cyAqIE1hdGguc2luKHJhZCk7XHJcblxyXG4gICAgICAgICAgICAgICAgLy8gXHU4RjZDXHU2MzYyXHU0RTNBXHU1QzRGXHU1RTU1XHU1NzUwXHU2ODA3XHVGRjA4XHU1RTk0XHU3NTI4XHU2NTc0XHU0RjUzXHU2NUNCXHU4RjZDXHVGRjA5XHJcbiAgICAgICAgICAgICAgICBjb25zdCBjb3NSID0gTWF0aC5jb3ModGhpcy5yb3RhdGlvbik7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBzaW5SID0gTWF0aC5zaW4odGhpcy5yb3RhdGlvbik7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBkeCA9IHdvcmxkWCAtIHRoaXMuY2VudGVyWDtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGR5ID0gd29ybGRZIC0gdGhpcy5jZW50ZXJZO1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgc2NyZWVuWCA9IHRoaXMuY2VudGVyWCArIGR4ICogY29zUiAtIGR5ICogc2luUjtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHNjcmVlblkgPSB0aGlzLmNlbnRlclkgKyBkeCAqIHNpblIgKyBkeSAqIGNvc1I7XHJcblxyXG4gICAgICAgICAgICAgICAgY29uc3Qgcm90YXRlID0gKGFuZyArIDkwKSAlIDM2MDtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LnNhdmUoKTtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LnRyYW5zbGF0ZSh3b3JsZFgsIHdvcmxkWSk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5yb3RhdGUoKHJvdGF0ZSAqIE1hdGguUEkpIC8gMTgwKTtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LmZvbnQgPSBgJHtsYXllci5mb250U2l6ZX1weCBcIk1pY3Jvc29mdCBZYUhlaVwiLCBTaW1IZWksIHNhbnMtc2VyaWZgO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHguZmlsbFN0eWxlID0gbGF5ZXIuY29sb3I7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHguZmlsbFRleHQoZGlzcGxheVRleHQsIDAsIDApO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHgucmVzdG9yZSgpO1xyXG5cclxuICAgICAgICAgICAgICAgIHRoaXMudGV4dFpvbmVzLnB1c2goe1xyXG4gICAgICAgICAgICAgICAgICAgIHg6IHNjcmVlblgsIHk6IHNjcmVlblksIGxheWVySWR4OiBsaSwgaXRlbUlkeDogaSxcclxuICAgICAgICAgICAgICAgICAgICB0ZXh0OiB0ZXh0LFxyXG4gICAgICAgICAgICAgICAgICAgIGxpbms6IGxpbmtUYXJnZXQgfHwgdW5kZWZpbmVkXHJcbiAgICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gXHU1OTJBXHU2NzgxXHU1NkZFXHJcbiAgICAgICAgdGhpcy5kcmF3VGFpamkodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIDcwKTtcclxuICAgICAgICBpZiAodGhpcy5kYXRhLmNlbnRlclRleHQpIHtcclxuICAgICAgICAgICAgdGhpcy5jdHguZm9udCA9ICcyOHB4IFwiTWljcm9zb2Z0IFlhSGVpXCIsIFNpbUhlaSwgc2Fucy1zZXJpZic7XHJcbiAgICAgICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcclxuICAgICAgICAgICAgdGhpcy5jdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XHJcbiAgICAgICAgICAgIHRoaXMuY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xyXG4gICAgICAgICAgICB0aGlzLmN0eC5maWxsVGV4dCh0aGlzLmRhdGEuY2VudGVyVGV4dCwgdGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgdGhpcy5jdHgucmVzdG9yZSgpO1xyXG5cclxuICAgICAgICAvLyBcdTk4NzZcdTkwRThcdTUzQzJcdTgwMDNcdTUyM0JcdTdFQkZcdUZGMDhcdTRFMERcdTUzRDdcdTY1Q0JcdThGNkNcdTVGNzFcdTU0Q0RcdUZGMDlcclxuICAgICAgICBpZiAodGhpcy5zaG93VG9wTWFya2VyKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHRvcFkgPSB0aGlzLmNlbnRlclkgLSAodGhpcy5kYXRhLmJhc2VSYWRpdXMhICsgdGhpcy5kYXRhLnJhZGl1c1N0ZXAhICogdGhpcy5sYXllcnMubGVuZ3RoICsgMzApO1xyXG4gICAgICAgICAgICB0aGlzLmN0eC5iZWdpblBhdGgoKTtcclxuICAgICAgICAgICAgdGhpcy5jdHgubW92ZVRvKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKTtcclxuICAgICAgICAgICAgdGhpcy5jdHgubGluZVRvKHRoaXMuY2VudGVyWCwgdG9wWSk7XHJcbiAgICAgICAgICAgIHRoaXMuY3R4LnN0cm9rZVN0eWxlID0gJyNGRjg4ODgnO1xyXG4gICAgICAgICAgICB0aGlzLmN0eC5saW5lV2lkdGggPSAxLjU7XHJcbiAgICAgICAgICAgIHRoaXMuY3R4LnN0cm9rZSgpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBwcml2YXRlIGRyYXdUYWlqaShjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByOiBudW1iZXIpIHtcclxuICAgICAgICB0aGlzLmN0eC5zYXZlKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYmVnaW5QYXRoKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYXJjKGN4LCBjeSwgciwgMCwgMiAqIE1hdGguUEkpO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjMDAwJztcclxuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XHJcbiAgICAgICAgdGhpcy5jdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZic7XHJcbiAgICAgICAgdGhpcy5jdHgubGluZVdpZHRoID0gMjtcclxuICAgICAgICB0aGlzLmN0eC5zdHJva2UoKTtcclxuXHJcbiAgICAgICAgdGhpcy5jdHguYmVnaW5QYXRoKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYXJjKGN4LCBjeSwgciwgLU1hdGguUEkgLyAyLCBNYXRoLlBJIC8gMik7XHJcbiAgICAgICAgdGhpcy5jdHguZmlsbFN0eWxlID0gJyNmZmYnO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGwoKTtcclxuXHJcbiAgICAgICAgdGhpcy5jdHguYmVnaW5QYXRoKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYXJjKGN4LCBjeSAtIHIgLyAyLCByIC8gMiwgMCwgMiAqIE1hdGguUEkpO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjZmZmJztcclxuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XHJcblxyXG4gICAgICAgIHRoaXMuY3R4LmJlZ2luUGF0aCgpO1xyXG4gICAgICAgIHRoaXMuY3R4LmFyYyhjeCwgY3kgKyByIC8gMiwgciAvIDIsIDAsIDIgKiBNYXRoLlBJKTtcclxuICAgICAgICB0aGlzLmN0eC5maWxsU3R5bGUgPSAnIzAwMCc7XHJcbiAgICAgICAgdGhpcy5jdHguZmlsbCgpO1xyXG5cclxuICAgICAgICBjb25zdCBleWVSID0gciAvIDEyO1xyXG4gICAgICAgIHRoaXMuY3R4LmJlZ2luUGF0aCgpO1xyXG4gICAgICAgIHRoaXMuY3R4LmFyYyhjeCwgY3kgLSByIC8gMiwgZXllUiwgMCwgMiAqIE1hdGguUEkpO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjMDAwJztcclxuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYmVnaW5QYXRoKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYXJjKGN4LCBjeSAtIHIgLyAyLCBleWVSIC8gMiwgMCwgMiAqIE1hdGguUEkpO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjZmZmJztcclxuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XHJcblxyXG4gICAgICAgIHRoaXMuY3R4LmJlZ2luUGF0aCgpO1xyXG4gICAgICAgIHRoaXMuY3R4LmFyYyhjeCwgY3kgKyByIC8gMiwgZXllUiwgMCwgMiAqIE1hdGguUEkpO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjZmZmJztcclxuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYmVnaW5QYXRoKCk7XHJcbiAgICAgICAgdGhpcy5jdHguYXJjKGN4LCBjeSArIHIgLyAyLCBleWVSIC8gMiwgMCwgMiAqIE1hdGguUEkpO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9ICcjMDAwJztcclxuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XHJcblxyXG4gICAgICAgIHRoaXMuY3R4LnJlc3RvcmUoKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBDdHJsK1x1NTM1NVx1NTFGQlx1OERGM1x1OEY2Q1xyXG4gICAgcHJpdmF0ZSBvbkNsaWNrKGU6IE1vdXNlRXZlbnQpIHtcclxuICAgICAgICBpZiAoIWUuY3RybEtleSAmJiAhZS5tZXRhS2V5KSByZXR1cm47XHJcbiAgICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xyXG4gICAgICAgIGNvbnN0IHN4ID0gdGhpcy5jYW52YXMud2lkdGggLyByZWN0LndpZHRoO1xyXG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5jYW52YXMuaGVpZ2h0IC8gcmVjdC5oZWlnaHQ7XHJcbiAgICAgICAgY29uc3QgbXggPSAoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAqIHN4O1xyXG4gICAgICAgIGNvbnN0IG15ID0gKGUuY2xpZW50WSAtIHJlY3QudG9wKSAqIHN5O1xyXG4gICAgICAgIGxldCBtaW5EaXN0ID0gMjA7XHJcbiAgICAgICAgbGV0IGhpdCA9IG51bGw7XHJcbiAgICAgICAgZm9yIChjb25zdCB6b25lIG9mIHRoaXMudGV4dFpvbmVzKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHpvbmUueCAtIG14LCB6b25lLnkgLSBteSk7XHJcbiAgICAgICAgICAgIGlmIChkaXN0IDwgbWluRGlzdCkge1xyXG4gICAgICAgICAgICAgICAgbWluRGlzdCA9IGRpc3Q7XHJcbiAgICAgICAgICAgICAgICBoaXQgPSB6b25lO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGlmIChoaXQpIHtcclxuICAgICAgICAgICAgaWYgKGhpdC5saW5rKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBsaW5rRmlsZSA9IHRoaXMucGx1Z2luLmFwcC5tZXRhZGF0YUNhY2hlLmdldEZpcnN0TGlua3BhdGhEZXN0KGhpdC5saW5rLCB0aGlzLmZpbGUucGF0aCk7XHJcbiAgICAgICAgICAgICAgICBpZiAobGlua0ZpbGUpIHtcclxuICAgICAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5hcHAud29ya3NwYWNlLm9wZW5MaW5rVGV4dChoaXQubGluaywgdGhpcy5maWxlLnBhdGgpO1xyXG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgICAgICAgICAgICBuZXcgTm90aWNlKGBcdTY3MkFcdTYyN0VcdTUyMzBcdTdCMTRcdThCQjA6ICR7aGl0Lmxpbmt9YCk7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLm9wZW5Ob3RlQnlUaXRsZShoaXQudGV4dCk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xyXG4gICAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBwcml2YXRlIG9wZW5Ob3RlQnlUaXRsZSh0aXRsZTogc3RyaW5nKSB7XHJcbiAgICAgICAgY29uc3QgY2xlYW5UaXRsZSA9IHRpdGxlLnJlcGxhY2UoL15cXFtcXFt8XFxdXFxdJC9nLCAnJyk7XHJcbiAgICAgICAgY29uc3QgZmlsZSA9IHRoaXMucGx1Z2luLmFwcC5tZXRhZGF0YUNhY2hlLmdldEZpcnN0TGlua3BhdGhEZXN0KGNsZWFuVGl0bGUsICcnKTtcclxuICAgICAgICBpZiAoZmlsZSkge1xyXG4gICAgICAgICAgICB0aGlzLnBsdWdpbi5hcHAud29ya3NwYWNlLm9wZW5MaW5rVGV4dChjbGVhblRpdGxlLCAnJywgZmFsc2UpO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIG5ldyBOb3RpY2UoYFx1NjcyQVx1NjI3RVx1NTIzMFx1NjgwN1x1OTg5OFx1NEUzQVx1MjAxQyR7Y2xlYW5UaXRsZX1cdTIwMURcdTc2ODRcdTdCMTRcdThCQjBgKTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8gXHU1M0NDXHU1MUZCXHU3RjE2XHU4RjkxXHU2NTg3XHU1QjU3XHJcbiAgICBwcm90ZWN0ZWQgYXN5bmMgaGFuZGxlRGJsQ2xpY2soZTogTW91c2VFdmVudCk6IFByb21pc2U8dm9pZD4ge1xyXG4gICAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcclxuICAgICAgICBjb25zdCBzeCA9IHRoaXMuY2FudmFzLndpZHRoIC8gcmVjdC53aWR0aDtcclxuICAgICAgICBjb25zdCBzeSA9IHRoaXMuY2FudmFzLmhlaWdodCAvIHJlY3QuaGVpZ2h0O1xyXG4gICAgICAgIGNvbnN0IG14ID0gKGUuY2xpZW50WCAtIHJlY3QubGVmdCkgKiBzeDtcclxuICAgICAgICBjb25zdCBteSA9IChlLmNsaWVudFkgLSByZWN0LnRvcCkgKiBzeTtcclxuICAgICAgICBsZXQgbWluRGlzdCA9IDIwO1xyXG4gICAgICAgIGxldCBoaXQgPSBudWxsO1xyXG4gICAgICAgIGZvciAoY29uc3Qgem9uZSBvZiB0aGlzLnRleHRab25lcykge1xyXG4gICAgICAgICAgICBjb25zdCBkeCA9IHpvbmUueCAtIG14LCBkeSA9IHpvbmUueSAtIG15O1xyXG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xyXG4gICAgICAgICAgICBpZiAoZGlzdCA8IG1pbkRpc3QpIHtcclxuICAgICAgICAgICAgICAgIG1pbkRpc3QgPSBkaXN0O1xyXG4gICAgICAgICAgICAgICAgaGl0ID0gem9uZTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAoaGl0KSB7XHJcbiAgICAgICAgICAgIGNvbnN0IG5ld1RleHQgPSBhd2FpdCB0aGlzLnByb21wdEZvclRleHQoaGl0LnRleHQpO1xyXG4gICAgICAgICAgICBpZiAobmV3VGV4dCAhPT0gbnVsbCAmJiBuZXdUZXh0ICE9PSBoaXQudGV4dCkge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5kYXRhLmxheWVyc1toaXQubGF5ZXJJZHhdLml0ZW1zW2hpdC5pdGVtSWR4XSA9IG5ld1RleHQ7XHJcbiAgICAgICAgICAgICAgICBhd2FpdCB1cGRhdGVDb2RlQmxvY2sodGhpcy5maWxlLCB0aGlzLm9sZFNvdXJjZSwgdGhpcy5kYXRhLCB0aGlzLnBsdWdpbik7XHJcbiAgICAgICAgICAgICAgICB0aGlzLm9sZFNvdXJjZSA9IHNlcmlhbGl6ZUx1b3BhbkRhdGEodGhpcy5kYXRhLCB0aGlzLmRhdGEuX2Zvcm1hdCk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLm9uRGF0YUNoYW5nZSh0aGlzLmRhdGEpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmRyYXcoKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIC8vIFx1NTE1Q1x1NUU5NVx1RkYxQVx1NjhDMFx1NjdFNVx1NjYyRlx1NTQyNlx1NjcwOVx1OTRGRVx1NjNBNVxyXG4gICAgICAgICAgICBmb3IgKGNvbnN0IHpvbmUgb2YgdGhpcy50ZXh0Wm9uZXMpIHtcclxuICAgICAgICAgICAgICAgIGlmICh6b25lLmxpbmspIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBkeCA9IHpvbmUueCAtIG14LCBkeSA9IHpvbmUueSAtIG15O1xyXG4gICAgICAgICAgICAgICAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAxNSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBsaW5rRmlsZSA9IHRoaXMucGx1Z2luLmFwcC5tZXRhZGF0YUNhY2hlLmdldEZpcnN0TGlua3BhdGhEZXN0KHpvbmUubGluaywgdGhpcy5maWxlLnBhdGgpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBpZiAobGlua0ZpbGUpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMucGx1Z2luLmFwcC53b3Jrc3BhY2Uub3BlbkxpbmtUZXh0KGxpbmtGaWxlLnBhdGgsIHRoaXMuZmlsZS5wYXRoKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG5ldyBOb3RpY2UoYFx1NjcyQVx1NjI3RVx1NTIzMFx1N0IxNFx1OEJCMDogJHt6b25lLmxpbmt9YCk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgICAgICAgICAgYnJlYWs7XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIHByaXZhdGUgcHJvbXB0Rm9yVGV4dChjdXJyZW50OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcclxuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgbW9kYWwgPSBuZXcgRWRpdFRleHRNb2RhbCh0aGlzLnBsdWdpbi5hcHAsIGN1cnJlbnQsIHJlc29sdmUpO1xyXG4gICAgICAgICAgICBtb2RhbC5vcGVuKCk7XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcbn0iLCAiaW1wb3J0IHsgTm90aWNlIH0gZnJvbSAnb2JzaWRpYW4nO1xyXG5cclxuZXhwb3J0IGFic3RyYWN0IGNsYXNzIEJhc2VSb3RhdGFibGVDYW52YXMge1xyXG4gICAgcHJvdGVjdGVkIGNhbnZhcyE6IEhUTUxDYW52YXNFbGVtZW50O1xyXG4gICAgcHJvdGVjdGVkIGN0eCE6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcclxuICAgIHByb3RlY3RlZCBjb250YWluZXI6IEhUTUxFbGVtZW50O1xyXG4gICAgcHJvdGVjdGVkIHdpZHRoID0gODAwO1xyXG4gICAgcHJvdGVjdGVkIGhlaWdodCA9IDgwMDtcclxuICAgIHByb3RlY3RlZCBjZW50ZXJYID0gNDAwO1xyXG4gICAgcHJvdGVjdGVkIGNlbnRlclkgPSA0MDA7XHJcblxyXG4gICAgLy8gXHU2NTc0XHU0RjUzXHU2NUNCXHU4RjZDXHJcbiAgICBwcm90ZWN0ZWQgcm90YXRpb24gPSAwO1xyXG5cclxuICAgIC8vIFx1NjJENlx1NjJGRFx1NzJCNlx1NjAwMVxyXG4gICAgcHJvdGVjdGVkIGlzRHJhZ2dpbmcgPSBmYWxzZTtcclxuICAgIHByb3RlY3RlZCBpc0xheWVyUm90YXRpbmcgPSBmYWxzZTtcclxuICAgIHByb3RlY3RlZCByb3RhdGluZ0RlcHRoT3JJZHg6IG51bWJlciA9IC0xOyAvLyBkZXB0aCAoc3VuYnVyc3QpIFx1NjIxNiBsYXllcklkeCAobHVvcGFuKVxyXG5cclxuICAgIHByb3RlY3RlZCBsYXN0TW91c2VBbmdsZSA9IDA7XHJcbiAgICBwcm90ZWN0ZWQgbGFzdE1vdmVBbmdsZSA9IDA7XHJcbiAgICBwcm90ZWN0ZWQgbGFzdE1vdmVUaW1lID0gMDtcclxuICAgIHByb3RlY3RlZCB2ZWxvY2l0eSA9IDA7XHJcbiAgICBwcm90ZWN0ZWQgZnJpY3Rpb24gPSAwLjk4O1xyXG4gICAgcHJvdGVjdGVkIGluZXJ0aWFJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XHJcblxyXG4gICAgLy8gXHU2QkNGXHU1QzQyXHU3MkVDXHU3QUNCXHU2NUNCXHU4RjZDXHU1MDRGXHU3OUZCXHVGRjA4XHU1RjI3XHU1RUE2XHVGRjA5XHVGRjBDXHU1QjUwXHU3QzdCXHU1M0VGXHU4MUVBXHU1QjlBXHU0RTQ5IGtleSBcdTdDN0JcdTU3OEJcdUZGMDhudW1iZXJcdUZGMDlcclxuICAgIHByb3RlY3RlZCBsYXllclJvdGF0aW9uczogTWFwPG51bWJlciwgbnVtYmVyPiA9IG5ldyBNYXAoKTtcclxuXHJcbiAgICBjb25zdHJ1Y3Rvcihjb250YWluZXI6IEhUTUxFbGVtZW50KSB7XHJcbiAgICAgICAgdGhpcy5jb250YWluZXIgPSBjb250YWluZXI7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gXHU3NTMxXHU1QjUwXHU3QzdCXHU1QjlFXHU3M0IwXHU1MTc3XHU0RjUzXHU3RUQ4XHU1MjM2XHJcbiAgICBhYnN0cmFjdCBkcmF3KCk6IHZvaWQ7XHJcblxyXG4gICAgLy8gXHU1QjUwXHU3QzdCXHU1M0VGXHU5MUNEXHU1MTk5XHU0RUU1XHU1OTA0XHU3NDA2IFNoaWZ0K1x1NjJENlx1NjJGRFx1NUYwMFx1NTlDQlx1NTI0RFx1NzY4NFx1NTIyNFx1NjVBRFx1RkYwQ1x1OEZENFx1NTZERSB0cnVlIFx1ODg2OFx1NzkzQVx1NURGMlx1NTkwNFx1NzQwNlx1RkYwOFx1NEUwRFx1NEYxQVx1OEZEQlx1ODg0Q1x1NjU3NFx1NEY1M1x1NjVDQlx1OEY2Q1x1RkYwOVxyXG4gICAgcHJvdGVjdGVkIGhhbmRsZVNoaWZ0RHJhZ1N0YXJ0KGFuZ2xlOiBudW1iZXIsIHJhZGl1czogbnVtYmVyLCBlOiBNb3VzZUV2ZW50KTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFx1NUI1MFx1N0M3Qlx1NTNFRlx1OTFDRFx1NTE5OVx1RkYxQVNoaWZ0K1x1NjJENlx1NjJGRFx1NzlGQlx1NTJBOFxyXG4gICAgcHJvdGVjdGVkIGhhbmRsZVNoaWZ0RHJhZ01vdmUoYW5nbGU6IG51bWJlciwgZTogTW91c2VFdmVudCk6IHZvaWQgeyB9XHJcblxyXG4gICAgLy8gXHU1QjUwXHU3QzdCXHU1M0VGXHU5MUNEXHU1MTk5XHVGRjFBU2hpZnQrXHU2MkQ2XHU2MkZEXHU3RUQzXHU2NzVGXHJcbiAgICBwcm90ZWN0ZWQgaGFuZGxlU2hpZnREcmFnRW5kKCk6IHZvaWQgeyB9XHJcblxyXG4gICAgLy8gXHU1QjUwXHU3QzdCXHU1M0VGXHU5MUNEXHU1MTk5XHVGRjFBXHU1M0NDXHU1MUZCXHU1OTA0XHU3NDA2XHJcbiAgICBwcm90ZWN0ZWQgYWJzdHJhY3QgaGFuZGxlRGJsQ2xpY2soZTogTW91c2VFdmVudCk6IHZvaWQ7XHJcblxyXG4gICAgLy8gXHU1MjFEXHU1OUNCXHU1MzE2IENhbnZhcyBcdTU0OENcdTYzMDlcdTk0QUVcdUZGMDhcdTVCNTBcdTdDN0JcdThDMDNcdTc1MjhcdUZGMDlcclxuICAgIHByb3RlY3RlZCBpbml0Q2FudmFzKGV4dHJhQ2xhc3NOYW1lOiBzdHJpbmcsIGhhc0NvbnRyb2xzID0gdHJ1ZSkge1xyXG4gICAgICAgIHRoaXMuY29udGFpbmVyLmVtcHR5KCk7XHJcbiAgICAgICAgY29uc3Qgd3JhcHBlciA9IHRoaXMuY29udGFpbmVyLmNyZWF0ZURpdih7IGNsczogZXh0cmFDbGFzc05hbWUgfSk7XHJcbiAgICAgICAgdGhpcy5jYW52YXMgPSB3cmFwcGVyLmNyZWF0ZUVsKCdjYW52YXMnLCB7XHJcbiAgICAgICAgICAgIGNsczogYCR7ZXh0cmFDbGFzc05hbWV9LWNhbnZhc2AsXHJcbiAgICAgICAgICAgIGF0dHI6IHsgd2lkdGg6IHRoaXMud2lkdGgsIGhlaWdodDogdGhpcy5oZWlnaHQgfVxyXG4gICAgICAgIH0pO1xyXG4gICAgICAgIHRoaXMuY3R4ID0gdGhpcy5jYW52YXMuZ2V0Q29udGV4dCgnMmQnKSE7XHJcblxyXG4gICAgICAgIGlmIChoYXNDb250cm9scykge1xyXG4gICAgICAgICAgICBjb25zdCBjb250cm9scyA9IHdyYXBwZXIuY3JlYXRlRGl2KHsgY2xzOiAnbHVvcGFuLWNvbnRyb2xzJyB9KTtcclxuICAgICAgICAgICAgY29uc3QgcmVzZXRCdG4gPSBjb250cm9scy5jcmVhdGVFbCgnYnV0dG9uJywgeyB0ZXh0OiAnXHU5MUNEXHU3RjZFXHU4OUQyXHU1RUE2JyB9KTtcclxuICAgICAgICAgICAgcmVzZXRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnN0b3BJbmVydGlhKCk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnJvdGF0aW9uID0gMDtcclxuICAgICAgICAgICAgICAgIHRoaXMubGF5ZXJSb3RhdGlvbnMuY2xlYXIoKTtcclxuICAgICAgICAgICAgICAgIHRoaXMudmVsb2NpdHkgPSAwO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5kcmF3KCk7XHJcbiAgICAgICAgICAgIH0pO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAvLyBcdTlGMjBcdTY4MDdcdTU3NTBcdTY4MDdcdThGNkNcdTYzNjJcclxuICAgIHByb3RlY3RlZCBnZXRNb3VzZUFuZ2xlKGU6IE1vdXNlRXZlbnQpOiBudW1iZXIge1xyXG4gICAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcclxuICAgICAgICBjb25zdCBzeCA9IHRoaXMuY2FudmFzLndpZHRoIC8gcmVjdC53aWR0aDtcclxuICAgICAgICBjb25zdCBzeSA9IHRoaXMuY2FudmFzLmhlaWdodCAvIHJlY3QuaGVpZ2h0O1xyXG4gICAgICAgIGNvbnN0IG14ID0gKGUuY2xpZW50WCAtIHJlY3QubGVmdCkgKiBzeCAtIHRoaXMuY2VudGVyWDtcclxuICAgICAgICBjb25zdCBteSA9IChlLmNsaWVudFkgLSByZWN0LnRvcCkgKiBzeSAtIHRoaXMuY2VudGVyWTtcclxuICAgICAgICByZXR1cm4gTWF0aC5hdGFuMihteSwgbXgpO1xyXG4gICAgfVxyXG5cclxuICAgIHByb3RlY3RlZCBnZXRNb3VzZVJhZGl1cyhlOiBNb3VzZUV2ZW50KTogbnVtYmVyIHtcclxuICAgICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XHJcbiAgICAgICAgY29uc3Qgc3ggPSB0aGlzLmNhbnZhcy53aWR0aCAvIHJlY3Qud2lkdGg7XHJcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLmNhbnZhcy5oZWlnaHQgLyByZWN0LmhlaWdodDtcclxuICAgICAgICBjb25zdCBteCA9IChlLmNsaWVudFggLSByZWN0LmxlZnQpICogc3ggLSB0aGlzLmNlbnRlclg7XHJcbiAgICAgICAgY29uc3QgbXkgPSAoZS5jbGllbnRZIC0gcmVjdC50b3ApICogc3kgLSB0aGlzLmNlbnRlclk7XHJcbiAgICAgICAgcmV0dXJuIE1hdGguaHlwb3QobXgsIG15KTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBcdTRFOEJcdTRFRjZcdTdFRDFcdTVCOUFcclxuICAgIHByb3RlY3RlZCBiaW5kRXZlbnRzKCkge1xyXG4gICAgICAgIGNvbnN0IG9uTW91c2VEb3duID0gKGU6IE1vdXNlRXZlbnQpID0+IHtcclxuICAgICAgICAgICAgdGhpcy5zdG9wSW5lcnRpYSgpO1xyXG4gICAgICAgICAgICBjb25zdCBhbmdsZSA9IHRoaXMuZ2V0TW91c2VBbmdsZShlKTtcclxuICAgICAgICAgICAgY29uc3QgcmFkaXVzID0gdGhpcy5nZXRNb3VzZVJhZGl1cyhlKTtcclxuXHJcbiAgICAgICAgICAgIGlmIChlLnNoaWZ0S2V5ICYmIHRoaXMuaGFuZGxlU2hpZnREcmFnU3RhcnQoYW5nbGUsIHJhZGl1cywgZSkpIHtcclxuICAgICAgICAgICAgICAgIHRoaXMuaXNMYXllclJvdGF0aW5nID0gdHJ1ZTtcclxuICAgICAgICAgICAgICAgIHRoaXMubGFzdE1vdXNlQW5nbGUgPSBhbmdsZTtcclxuICAgICAgICAgICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdldy1yZXNpemUnO1xyXG4gICAgICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuO1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBcdTY1NzRcdTRGNTNcdTY1Q0JcdThGNkNcclxuICAgICAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcclxuICAgICAgICAgICAgdGhpcy5sYXN0TW91c2VBbmdsZSA9IGFuZ2xlO1xyXG4gICAgICAgICAgICB0aGlzLmxhc3RNb3ZlQW5nbGUgPSBhbmdsZTtcclxuICAgICAgICAgICAgdGhpcy5sYXN0TW92ZVRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcclxuICAgICAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWJiaW5nJztcclxuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xyXG4gICAgICAgIH07XHJcblxyXG4gICAgICAgIGNvbnN0IG9uTW91c2VNb3ZlID0gKGU6IE1vdXNlRXZlbnQpID0+IHtcclxuICAgICAgICAgICAgaWYgKHRoaXMuaXNMYXllclJvdGF0aW5nKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBuZXdBbmdsZSA9IHRoaXMuZ2V0TW91c2VBbmdsZShlKTtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGRlbHRhID0gbmV3QW5nbGUgLSB0aGlzLmxhc3RNb3VzZUFuZ2xlO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5oYW5kbGVTaGlmdERyYWdNb3ZlKG5ld0FuZ2xlLCBlKTtcclxuICAgICAgICAgICAgICAgIHRoaXMubGFzdE1vdXNlQW5nbGUgPSBuZXdBbmdsZTtcclxuICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcpIHJldHVybjtcclxuICAgICAgICAgICAgY29uc3QgbmV3QW5nbGUgPSB0aGlzLmdldE1vdXNlQW5nbGUoZSk7XHJcbiAgICAgICAgICAgIGNvbnN0IGRlbHRhID0gbmV3QW5nbGUgLSB0aGlzLmxhc3RNb3VzZUFuZ2xlO1xyXG4gICAgICAgICAgICB0aGlzLnJvdGF0aW9uICs9IGRlbHRhO1xyXG4gICAgICAgICAgICB0aGlzLmxhc3RNb3VzZUFuZ2xlID0gbmV3QW5nbGU7XHJcbiAgICAgICAgICAgIHRoaXMuZHJhdygpO1xyXG5cclxuICAgICAgICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XHJcbiAgICAgICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCAobm93IC0gdGhpcy5sYXN0TW92ZVRpbWUpIC8gMTAwMCk7XHJcbiAgICAgICAgICAgIGlmIChkdCA+IDAuMDEpIHtcclxuICAgICAgICAgICAgICAgIHRoaXMudmVsb2NpdHkgPSAobmV3QW5nbGUgLSB0aGlzLmxhc3RNb3ZlQW5nbGUpIC8gZHQ7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmxhc3RNb3ZlQW5nbGUgPSBuZXdBbmdsZTtcclxuICAgICAgICAgICAgICAgIHRoaXMubGFzdE1vdmVUaW1lID0gbm93O1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfTtcclxuXHJcbiAgICAgICAgY29uc3Qgb25Nb3VzZVVwID0gKCkgPT4ge1xyXG4gICAgICAgICAgICBpZiAodGhpcy5pc0xheWVyUm90YXRpbmcpIHtcclxuICAgICAgICAgICAgICAgIHRoaXMuaXNMYXllclJvdGF0aW5nID0gZmFsc2U7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYic7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmhhbmRsZVNoaWZ0RHJhZ0VuZCgpO1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuO1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xyXG4gICAgICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcclxuICAgICAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWInO1xyXG4gICAgICAgICAgICBpZiAoTWF0aC5hYnModGhpcy52ZWxvY2l0eSkgPiAwLjA1KSB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLnN0YXJ0SW5lcnRpYSgpO1xyXG4gICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgdGhpcy52ZWxvY2l0eSA9IDA7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICBjb25zdCBvbkRibENsaWNrID0gKGU6IE1vdXNlRXZlbnQpID0+IHtcclxuICAgICAgICAgICAgdGhpcy5oYW5kbGVEYmxDbGljayhlKTtcclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWRvd24nLCBvbk1vdXNlRG93bik7XHJcbiAgICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlbW92ZScsIG9uTW91c2VNb3ZlKTtcclxuICAgICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignbW91c2V1cCcsIG9uTW91c2VVcCk7XHJcbiAgICAgICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignZGJsY2xpY2snLCBvbkRibENsaWNrKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBcdTYwRUZcdTYwMjdcdTUyQThcdTc1M0JcclxuICAgIHByb3RlY3RlZCBzdGFydEluZXJ0aWEoKSB7XHJcbiAgICAgICAgaWYgKHRoaXMuaW5lcnRpYUlkKSBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLmluZXJ0aWFJZCk7XHJcbiAgICAgICAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XHJcbiAgICAgICAgY29uc3Qgc3RlcCA9IChub3c6IG51bWJlcikgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDMzLCAobm93IC0gbGFzdFRpbWUpIC8gMTAwMCk7XHJcbiAgICAgICAgICAgIGlmIChkdCA8PSAwKSB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmluZXJ0aWFJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShzdGVwKTtcclxuICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB0aGlzLnZlbG9jaXR5ICo9IE1hdGgucG93KHRoaXMuZnJpY3Rpb24sIGR0ICogNjApO1xyXG4gICAgICAgICAgICB0aGlzLnJvdGF0aW9uICs9IHRoaXMudmVsb2NpdHkgKiBkdDtcclxuICAgICAgICAgICAgdGhpcy5kcmF3KCk7XHJcbiAgICAgICAgICAgIGxhc3RUaW1lID0gbm93O1xyXG4gICAgICAgICAgICBpZiAoTWF0aC5hYnModGhpcy52ZWxvY2l0eSkgPCAwLjAwNSkge1xyXG4gICAgICAgICAgICAgICAgdGhpcy52ZWxvY2l0eSA9IDA7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmluZXJ0aWFJZCA9IG51bGw7XHJcbiAgICAgICAgICAgICAgICByZXR1cm47XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgdGhpcy5pbmVydGlhSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoc3RlcCk7XHJcbiAgICAgICAgfTtcclxuICAgICAgICB0aGlzLmluZXJ0aWFJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShzdGVwKTtcclxuICAgIH1cclxuXHJcbiAgICBwcm90ZWN0ZWQgc3RvcEluZXJ0aWEoKSB7XHJcbiAgICAgICAgaWYgKHRoaXMuaW5lcnRpYUlkKSB7XHJcbiAgICAgICAgICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMuaW5lcnRpYUlkKTtcclxuICAgICAgICAgICAgdGhpcy5pbmVydGlhSWQgPSBudWxsO1xyXG4gICAgICAgIH1cclxuICAgICAgICB0aGlzLnZlbG9jaXR5ID0gMDtcclxuICAgIH1cclxuXHJcbiAgICBwdWJsaWMgZGVzdHJveSgpIHtcclxuICAgICAgICB0aGlzLnN0b3BJbmVydGlhKCk7XHJcbiAgICB9XHJcbn0iLCAiaW1wb3J0IHsgQXBwLCBQbHVnaW5TZXR0aW5nVGFiLCBTZXR0aW5nIH0gZnJvbSAnb2JzaWRpYW4nO1xyXG5pbXBvcnQgdHlwZSBMdW9wYW5JbnRlZ3JhdGVkUGx1Z2luIGZyb20gJy4vbWFpbic7XHJcblxyXG5leHBvcnQgY2xhc3MgTHVvcGFuU2V0dGluZ1RhYiBleHRlbmRzIFBsdWdpblNldHRpbmdUYWIge1xyXG4gICAgcGx1Z2luOiBMdW9wYW5JbnRlZ3JhdGVkUGx1Z2luO1xyXG5cclxuICAgIGNvbnN0cnVjdG9yKGFwcDogQXBwLCBwbHVnaW46IEx1b3BhbkludGVncmF0ZWRQbHVnaW4pIHtcclxuICAgICAgICBzdXBlcihhcHAsIHBsdWdpbik7XHJcbiAgICAgICAgdGhpcy5wbHVnaW4gPSBwbHVnaW47XHJcbiAgICB9XHJcblxyXG4gICAgZGlzcGxheSgpOiB2b2lkIHtcclxuICAgICAgICBjb25zdCB7IGNvbnRhaW5lckVsIH0gPSB0aGlzO1xyXG4gICAgICAgIGNvbnRhaW5lckVsLmVtcHR5KCk7XHJcbiAgICAgICAgY29udGFpbmVyRWwuY3JlYXRlRWwoJ2gyJywgeyB0ZXh0OiAnXHU3RjU3XHU3NkQ4XHU2M0QyXHU0RUY2XHU4QkJFXHU3RjZFJyB9KTtcclxuXHJcbiAgICAgICAgbmV3IFNldHRpbmcoY29udGFpbmVyRWwpXHJcbiAgICAgICAgICAgIC5zZXROYW1lKCdcdTY2M0VcdTc5M0FcdTk4NzZcdTkwRThcdTUzQzJcdTgwMDNcdTUyM0JcdTdFQkYnKVxyXG4gICAgICAgICAgICAuc2V0RGVzYygnXHU0RUNFXHU1NzA2XHU1RkMzXHU1MjMwXHU2QjYzXHU0RTBBXHU2NUI5XHU3RUQ4XHU1MjM2XHU0RTAwXHU2NzYxXHU3RUM2XHU3RUJGXHVGRjA4XHU0RTBEXHU5NjhGXHU3RjU3XHU3NkQ4XHU2NUNCXHU4RjZDXHVGRjA5JylcclxuICAgICAgICAgICAgLmFkZFRvZ2dsZSh0b2dnbGUgPT4gdG9nZ2xlXHJcbiAgICAgICAgICAgICAgICAuc2V0VmFsdWUodGhpcy5wbHVnaW4uc2V0dGluZ3Muc2hvd1RvcE1hcmtlcilcclxuICAgICAgICAgICAgICAgIC5vbkNoYW5nZShhc3luYyAodmFsdWUpID0+IHtcclxuICAgICAgICAgICAgICAgICAgICB0aGlzLnBsdWdpbi5zZXR0aW5ncy5zaG93VG9wTWFya2VyID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4ucmVmcmVzaEFsbFJlbmRlcmVycygpO1xyXG4gICAgICAgICAgICAgICAgfSkpO1xyXG5cclxuICAgICAgICBuZXcgU2V0dGluZyhjb250YWluZXJFbClcclxuICAgICAgICAgICAgLnNldE5hbWUoJ1x1NjYzRVx1NzkzQVx1NjI0N1x1NTMzQVx1NTIwNlx1NzU0Q1x1N0VCRicpXHJcbiAgICAgICAgICAgIC5zZXREZXNjKCdcdTU3MjhcdTZCQ0ZcdTRFMkFcdTYyNDdcdTUzM0FcdTRFNEJcdTk1RjRcdTdFRDhcdTUyMzZcdTVGODhcdTg2NUFcdTc2ODRcdTUzNEFcdTkwMEZcdTY2MEVcdTVGODRcdTU0MTFcdTdFQzZcdTdFQkYnKVxyXG4gICAgICAgICAgICAuYWRkVG9nZ2xlKHRvZ2dsZSA9PiB0b2dnbGVcclxuICAgICAgICAgICAgICAgIC5zZXRWYWx1ZSh0aGlzLnBsdWdpbi5zZXR0aW5ncy5zaG93U2VjdG9yRGl2aWRlcnMpXHJcbiAgICAgICAgICAgICAgICAub25DaGFuZ2UoYXN5bmMgKHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4uc2V0dGluZ3Muc2hvd1NlY3RvckRpdmlkZXJzID0gdmFsdWU7XHJcbiAgICAgICAgICAgICAgICAgICAgYXdhaXQgdGhpcy5wbHVnaW4uc2F2ZVNldHRpbmdzKCk7XHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5wbHVnaW4ucmVmcmVzaEFsbFJlbmRlcmVycygpO1xyXG4gICAgICAgICAgICAgICAgfSkpO1xyXG4gICAgfVxyXG59IiwgImltcG9ydCB7IFRGaWxlLCBOb3RpY2UgfSBmcm9tICdvYnNpZGlhbic7XHJcbmltcG9ydCB7IEVkaXRUZXh0TW9kYWwgfSBmcm9tICcuL21vZGFscyc7XHJcbmltcG9ydCB7IEJhc2VSb3RhdGFibGVDYW52YXMgfSBmcm9tICcuL2Jhc2UtcmVuZGVyZXInO1xyXG5pbXBvcnQgdHlwZSBMdW9wYW5JbnRlZ3JhdGVkUGx1Z2luIGZyb20gJy4vbWFpbic7XHJcblxyXG4vLyAtLS0tLS0tLS0tIFx1N0M3Qlx1NTc4Qlx1NUI5QVx1NEU0OSAtLS0tLS0tLS0tXHJcbmludGVyZmFjZSBIZWFkaW5nTm9kZSB7XHJcbiAgICB0ZXh0OiBzdHJpbmc7XHJcbiAgICBsZXZlbDogbnVtYmVyO1xyXG4gICAgY2hpbGRyZW46IEhlYWRpbmdOb2RlW107XHJcbiAgICByYXdMaW5lPzogc3RyaW5nO1xyXG4gICAgZmlsZT86IFRGaWxlO1xyXG4gICAgbGluZT86IG51bWJlcjtcclxufVxyXG5cclxuaW50ZXJmYWNlIEhlYWRpbmdSYXcge1xyXG4gICAgbGV2ZWw6IG51bWJlcjtcclxuICAgIHRleHQ6IHN0cmluZztcclxuICAgIGxpbmU6IG51bWJlcjtcclxuICAgIHJhdzogc3RyaW5nO1xyXG4gICAgZmlsZTogVEZpbGU7XHJcbn1cclxuXHJcbi8vIC0tLS0tLS0tLS0gXHU2Nzg0XHU1RUZBXHU2ODA3XHU5ODk4XHU2ODExIC0tLS0tLS0tLS1cclxuZnVuY3Rpb24gYnVpbGRIZWFkaW5nVHJlZShoZWFkaW5nczogSGVhZGluZ1Jhd1tdKTogSGVhZGluZ05vZGVbXSB7XHJcbiAgICBjb25zdCByb290czogSGVhZGluZ05vZGVbXSA9IFtdO1xyXG4gICAgY29uc3Qgc3RhY2s6IEhlYWRpbmdOb2RlW10gPSBbXTtcclxuICAgIGZvciAoY29uc3QgaCBvZiBoZWFkaW5ncykge1xyXG4gICAgICAgIGNvbnN0IG5vZGU6IEhlYWRpbmdOb2RlID0ge1xyXG4gICAgICAgICAgICB0ZXh0OiBoLnRleHQsXHJcbiAgICAgICAgICAgIGxldmVsOiBoLmxldmVsLFxyXG4gICAgICAgICAgICBjaGlsZHJlbjogW10sXHJcbiAgICAgICAgICAgIHJhd0xpbmU6IGgucmF3LFxyXG4gICAgICAgICAgICBmaWxlOiBoLmZpbGUsXHJcbiAgICAgICAgICAgIGxpbmU6IGgubGluZSxcclxuICAgICAgICB9O1xyXG4gICAgICAgIHdoaWxlIChzdGFjay5sZW5ndGggPiAwICYmIHN0YWNrW3N0YWNrLmxlbmd0aCAtIDFdLmxldmVsID49IGgubGV2ZWwpIHtcclxuICAgICAgICAgICAgc3RhY2sucG9wKCk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGlmIChzdGFjay5sZW5ndGggPT09IDApIHtcclxuICAgICAgICAgICAgcm9vdHMucHVzaChub2RlKTtcclxuICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICBzdGFja1tzdGFjay5sZW5ndGggLSAxXS5jaGlsZHJlbi5wdXNoKG5vZGUpO1xyXG4gICAgICAgIH1cclxuICAgICAgICBzdGFjay5wdXNoKG5vZGUpO1xyXG4gICAgfVxyXG4gICAgcmV0dXJuIHJvb3RzO1xyXG59XHJcblxyXG4vLyAtLS0tLS0tLS0tIFx1NjVFRFx1NjVFNVx1NTZGRVx1NkUzMlx1NjdEM1x1NTY2OCAtLS0tLS0tLS0tXHJcbmV4cG9ydCBjbGFzcyBTdW5idXJzdFJlbmRlcmVyIGV4dGVuZHMgQmFzZVJvdGF0YWJsZUNhbnZhcyB7XHJcbiAgICBwcml2YXRlIHJvb3RzOiBIZWFkaW5nTm9kZVtdO1xyXG4gICAgcHJpdmF0ZSBtYXhEZXB0aDogbnVtYmVyO1xyXG4gICAgcHJpdmF0ZSB0ZXh0Wm9uZXM6IHtcclxuICAgICAgICB4OiBudW1iZXI7IHk6IG51bWJlcjsgZGVwdGg6IG51bWJlcjsgaW5kZXg6IG51bWJlcjsgbm9kZTogSGVhZGluZ05vZGU7XHJcbiAgICB9W10gPSBbXTtcclxuICAgIHByaXZhdGUgcGx1Z2luOiBMdW9wYW5JbnRlZ3JhdGVkUGx1Z2luO1xyXG4gICAgLy8gXHU3NTI4XHU0RThFIFNoaWZ0K1x1NjJENlx1NjJGRFx1NjVGNlx1NEZERFx1NUI1OFx1NjI0N1x1NTMzQVx1NEZFMVx1NjA2RlxyXG4gICAgcHJpdmF0ZSBkcmFnVGFyZ2V0OiB7XHJcbiAgICAgICAgZGVwdGg6IG51bWJlcjtcclxuICAgICAgICBwYXJlbnRDaGlsZHJlbjogSGVhZGluZ05vZGVbXTtcclxuICAgICAgICBvcmlnaW5hbEluZGV4OiBudW1iZXI7XHJcbiAgICAgICAgbm9kZTogSGVhZGluZ05vZGU7XHJcbiAgICB9IHwgbnVsbCA9IG51bGw7XHJcblxyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgY29udGFpbmVyOiBIVE1MRWxlbWVudCxcclxuICAgICAgICBub3RlRGF0YTogeyBub3RlTmFtZTogc3RyaW5nOyBoZWFkaW5nczogSGVhZGluZ1Jhd1tdIH1bXSxcclxuICAgICAgICBwbHVnaW46IEx1b3BhbkludGVncmF0ZWRQbHVnaW4sXHJcbiAgICApIHtcclxuICAgICAgICBzdXBlcihjb250YWluZXIpO1xyXG4gICAgICAgIHRoaXMucGx1Z2luID0gcGx1Z2luO1xyXG4gICAgICAgIC8vIFx1NEUzQVx1NkJDRlx1NEUyQVx1N0IxNFx1OEJCMFx1NTIxQlx1NUVGQVx1ODY1QVx1NjJERlx1NjgzOVx1ODI4Mlx1NzBCOVx1RkYwOFx1NkRGMVx1NUVBNjBcdUZGMDlcclxuICAgICAgICB0aGlzLnJvb3RzID0gbm90ZURhdGEubWFwKGRhdGEgPT4gKHtcclxuICAgICAgICAgICAgdGV4dDogZGF0YS5ub3RlTmFtZSxcclxuICAgICAgICAgICAgbGV2ZWw6IDAsXHJcbiAgICAgICAgICAgIGNoaWxkcmVuOiBidWlsZEhlYWRpbmdUcmVlKGRhdGEuaGVhZGluZ3MpLFxyXG4gICAgICAgIH0pKTtcclxuICAgICAgICBjb25zdCBtYXhMZXZlbCA9IE1hdGgubWF4KDAsIC4uLm5vdGVEYXRhLmZsYXRNYXAoZCA9PiBkLmhlYWRpbmdzLm1hcChoID0+IGgubGV2ZWwpKSk7XHJcbiAgICAgICAgdGhpcy5tYXhEZXB0aCA9IG1heExldmVsICsgMTtcclxuICAgICAgICB0aGlzLmluaXRDYW52YXMoJ3N1bmJ1cnN0LWNvbnRhaW5lcicpO1xyXG4gICAgICAgIHRoaXMuYmluZEV2ZW50cygpO1xyXG4gICAgICAgIHRoaXMuZHJhdygpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFx1ODNCN1x1NTNENlx1NkRGMVx1NUVBNlx1RkYwOFx1NjgzOVx1NjM2RVx1NTM0QVx1NUY4NFx1RkYwOVxyXG4gICAgcHJpdmF0ZSBnZXREZXB0aChyYWRpdXM6IG51bWJlcik6IG51bWJlciB7XHJcbiAgICAgICAgY29uc3QgdG90YWxSYWRpdXMgPSAzNTA7XHJcbiAgICAgICAgY29uc3QgcmFkaXVzU3RlcCA9IHRvdGFsUmFkaXVzIC8gdGhpcy5tYXhEZXB0aDtcclxuICAgICAgICByZXR1cm4gTWF0aC5mbG9vcihyYWRpdXMgLyByYWRpdXNTdGVwKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBcdTU0N0RcdTRFMkRcdTZENEJcdThCRDVcclxuICAgIHByaXZhdGUgaGl0VGVzdChhbmdsZTogbnVtYmVyLCByYWRpdXM6IG51bWJlciwgZGVwdGg6IG51bWJlcik6IHtcclxuICAgICAgICBkZXB0aDogbnVtYmVyO1xyXG4gICAgICAgIHBhcmVudENoaWxkcmVuOiBIZWFkaW5nTm9kZVtdO1xyXG4gICAgICAgIG9yaWdpbmFsSW5kZXg6IG51bWJlcjtcclxuICAgICAgICBub2RlOiBIZWFkaW5nTm9kZTtcclxuICAgIH0gfCBudWxsIHtcclxuICAgICAgICBpZiAoZGVwdGggPCAwIHx8IGRlcHRoID4gdGhpcy5tYXhEZXB0aCkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgY29uc3QgdG90YWxSYWRpdXMgPSAzNTA7XHJcbiAgICAgICAgY29uc3QgcmFkaXVzU3RlcCA9IHRvdGFsUmFkaXVzIC8gdGhpcy5tYXhEZXB0aDtcclxuICAgICAgICBjb25zdCBpbm5lclJhZGl1cyA9IGRlcHRoICogcmFkaXVzU3RlcDtcclxuICAgICAgICBjb25zdCBvdXRlclJhZGl1cyA9IGlubmVyUmFkaXVzICsgcmFkaXVzU3RlcDtcclxuICAgICAgICBpZiAocmFkaXVzIDwgaW5uZXJSYWRpdXMgfHwgcmFkaXVzID4gb3V0ZXJSYWRpdXMpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICBjb25zdCBzZWFyY2hQYXJlbnQgPSAoXHJcbiAgICAgICAgICAgIG5vZGVzOiBIZWFkaW5nTm9kZVtdLFxyXG4gICAgICAgICAgICBzdGFydEFuZ2xlOiBudW1iZXIsXHJcbiAgICAgICAgICAgIGVuZEFuZ2xlOiBudW1iZXIsXHJcbiAgICAgICAgICAgIGN1cnJlbnREZXB0aDogbnVtYmVyXHJcbiAgICAgICAgKTogeyBwYXJlbnRDaGlsZHJlbjogSGVhZGluZ05vZGVbXTsgc3RhcnRBbmdsZTogbnVtYmVyOyBlbmRBbmdsZTogbnVtYmVyIH0gfCBudWxsID0+IHtcclxuICAgICAgICAgICAgaWYgKGN1cnJlbnREZXB0aCA9PT0gZGVwdGggLSAxKSB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4geyBwYXJlbnRDaGlsZHJlbjogbm9kZXMsIHN0YXJ0QW5nbGUsIGVuZEFuZ2xlIH07XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgY29uc3QgbGF5ZXJPZmZzZXQgPSB0aGlzLmxheWVyUm90YXRpb25zLmdldChjdXJyZW50RGVwdGgpIHx8IDA7XHJcbiAgICAgICAgICAgIGNvbnN0IGFkanVzdGVkU3RhcnQgPSBzdGFydEFuZ2xlICsgbGF5ZXJPZmZzZXQ7XHJcbiAgICAgICAgICAgIGNvbnN0IGFkanVzdGVkRW5kID0gZW5kQW5nbGUgKyBsYXllck9mZnNldDtcclxuICAgICAgICAgICAgY29uc3QgdG90YWxBbmdsZSA9IGFkanVzdGVkRW5kIC0gYWRqdXN0ZWRTdGFydDtcclxuICAgICAgICAgICAgY29uc3QgYW5nbGVQZXJOb2RlID0gdG90YWxBbmdsZSAvIG5vZGVzLmxlbmd0aDtcclxuICAgICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBub2Rlcy5sZW5ndGg7IGkrKykge1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2ldO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgY2hpbGRTdGFydCA9IGFkanVzdGVkU3RhcnQgKyBpICogYW5nbGVQZXJOb2RlO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgY2hpbGRFbmQgPSBjaGlsZFN0YXJ0ICsgYW5nbGVQZXJOb2RlO1xyXG4gICAgICAgICAgICAgICAgaWYgKG5vZGUuY2hpbGRyZW4ubGVuZ3RoID4gMCAmJiBjdXJyZW50RGVwdGggPCBkZXB0aCAtIDEpIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCByZXN1bHQgPSBzZWFyY2hQYXJlbnQobm9kZS5jaGlsZHJlbiwgY2hpbGRTdGFydCwgY2hpbGRFbmQsIGN1cnJlbnREZXB0aCArIDEpO1xyXG4gICAgICAgICAgICAgICAgICAgIGlmIChyZXN1bHQpIHJldHVybiByZXN1bHQ7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfTtcclxuXHJcbiAgICAgICAgaWYgKGRlcHRoID09PSAwKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGxheWVyT2Zmc2V0ID0gdGhpcy5sYXllclJvdGF0aW9ucy5nZXQoMCkgfHwgMDtcclxuICAgICAgICAgICAgY29uc3QgYWRqdXN0ZWRTdGFydCA9IGxheWVyT2Zmc2V0O1xyXG4gICAgICAgICAgICBjb25zdCBhZGp1c3RlZEVuZCA9IDIgKiBNYXRoLlBJICsgbGF5ZXJPZmZzZXQ7XHJcbiAgICAgICAgICAgIGNvbnN0IHRvdGFsQW5nbGUgPSBhZGp1c3RlZEVuZCAtIGFkanVzdGVkU3RhcnQ7XHJcbiAgICAgICAgICAgIGNvbnN0IGFuZ2xlUGVyTm9kZSA9IHRvdGFsQW5nbGUgLyB0aGlzLnJvb3RzLmxlbmd0aDtcclxuICAgICAgICAgICAgY29uc3QgbG9jYWxBbmdsZSA9ICgoYW5nbGUgLSBhZGp1c3RlZFN0YXJ0KSAlICgyICogTWF0aC5QSSkgKyAyICogTWF0aC5QSSkgJSAoMiAqIE1hdGguUEkpO1xyXG4gICAgICAgICAgICBjb25zdCBpbmRleCA9IE1hdGguZmxvb3IobG9jYWxBbmdsZSAvIGFuZ2xlUGVyTm9kZSk7XHJcbiAgICAgICAgICAgIGlmIChpbmRleCA+PSAwICYmIGluZGV4IDwgdGhpcy5yb290cy5sZW5ndGgpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiB7IGRlcHRoOiAwLCBwYXJlbnRDaGlsZHJlbjogdGhpcy5yb290cywgb3JpZ2luYWxJbmRleDogaW5kZXgsIG5vZGU6IHRoaXMucm9vdHNbaW5kZXhdIH07XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBjb25zdCBwYXJlbnRSZXN1bHQgPSBzZWFyY2hQYXJlbnQodGhpcy5yb290cywgMCwgMiAqIE1hdGguUEksIDApO1xyXG4gICAgICAgIGlmICghcGFyZW50UmVzdWx0KSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgY29uc3QgeyBwYXJlbnRDaGlsZHJlbiwgc3RhcnRBbmdsZSwgZW5kQW5nbGUgfSA9IHBhcmVudFJlc3VsdDtcclxuICAgICAgICBjb25zdCBsYXllck9mZnNldCA9IHRoaXMubGF5ZXJSb3RhdGlvbnMuZ2V0KGRlcHRoKSB8fCAwO1xyXG4gICAgICAgIGNvbnN0IGFkanVzdGVkU3RhcnQgPSBzdGFydEFuZ2xlICsgbGF5ZXJPZmZzZXQ7XHJcbiAgICAgICAgY29uc3QgYWRqdXN0ZWRFbmQgPSBlbmRBbmdsZSArIGxheWVyT2Zmc2V0O1xyXG4gICAgICAgIGNvbnN0IHRvdGFsQW5nbGUgPSBhZGp1c3RlZEVuZCAtIGFkanVzdGVkU3RhcnQ7XHJcbiAgICAgICAgY29uc3QgYW5nbGVQZXJOb2RlID0gdG90YWxBbmdsZSAvIHBhcmVudENoaWxkcmVuLmxlbmd0aDtcclxuICAgICAgICBjb25zdCBsb2NhbEFuZ2xlID0gKChhbmdsZSAtIGFkanVzdGVkU3RhcnQpICUgKDIgKiBNYXRoLlBJKSArIDIgKiBNYXRoLlBJKSAlICgyICogTWF0aC5QSSk7XHJcbiAgICAgICAgY29uc3QgaW5kZXggPSBNYXRoLmZsb29yKGxvY2FsQW5nbGUgLyBhbmdsZVBlck5vZGUpO1xyXG4gICAgICAgIGlmIChpbmRleCA+PSAwICYmIGluZGV4IDwgcGFyZW50Q2hpbGRyZW4ubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB7IGRlcHRoLCBwYXJlbnRDaGlsZHJlbiwgb3JpZ2luYWxJbmRleDogaW5kZXgsIG5vZGU6IHBhcmVudENoaWxkcmVuW2luZGV4XSB9O1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvLyBTaGlmdCtcdTYyRDZcdTYyRkRcdTVGMDBcdTU5Q0JcclxuICAgIHByb3RlY3RlZCBoYW5kbGVTaGlmdERyYWdTdGFydChhbmdsZTogbnVtYmVyLCByYWRpdXM6IG51bWJlciwgZTogTW91c2VFdmVudCk6IGJvb2xlYW4ge1xyXG4gICAgICAgIGNvbnN0IGRlcHRoID0gdGhpcy5nZXREZXB0aChyYWRpdXMpO1xyXG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMuaGl0VGVzdChhbmdsZSwgcmFkaXVzLCBkZXB0aCk7XHJcbiAgICAgICAgaWYgKGhpdCAmJiBkZXB0aCA+IDApIHtcclxuICAgICAgICAgICAgdGhpcy5yb3RhdGluZ0RlcHRoT3JJZHggPSBkZXB0aDtcclxuICAgICAgICAgICAgdGhpcy5kcmFnVGFyZ2V0ID0gaGl0O1xyXG4gICAgICAgICAgICByZXR1cm4gdHJ1ZTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFNoaWZ0K1x1NjJENlx1NjJGRFx1NzlGQlx1NTJBOFxyXG4gICAgcHJvdGVjdGVkIGhhbmRsZVNoaWZ0RHJhZ01vdmUoYW5nbGU6IG51bWJlciwgZTogTW91c2VFdmVudCk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IGRlcHRoID0gdGhpcy5yb3RhdGluZ0RlcHRoT3JJZHg7XHJcbiAgICAgICAgY29uc3QgY3VycmVudE9mZnNldCA9IHRoaXMubGF5ZXJSb3RhdGlvbnMuZ2V0KGRlcHRoKSB8fCAwO1xyXG4gICAgICAgIGNvbnN0IGRlbHRhID0gYW5nbGUgLSB0aGlzLmxhc3RNb3VzZUFuZ2xlO1xyXG4gICAgICAgIHRoaXMubGF5ZXJSb3RhdGlvbnMuc2V0KGRlcHRoLCBjdXJyZW50T2Zmc2V0ICsgZGVsdGEpO1xyXG4gICAgICAgIHRoaXMuZHJhdygpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFNoaWZ0K1x1NjJENlx1NjJGRFx1N0VEM1x1Njc1Rlx1RkYxQVx1NUZBQVx1NzNBRlx1NzlGQlx1NEY0RFx1OEJFNVx1NUM0MlxyXG4gICAgcHJvdGVjdGVkIGhhbmRsZVNoaWZ0RHJhZ0VuZCgpOiB2b2lkIHtcclxuICAgICAgICBjb25zdCBkZXB0aCA9IHRoaXMucm90YXRpbmdEZXB0aE9ySWR4O1xyXG4gICAgICAgIGlmICh0aGlzLmRyYWdUYXJnZXQgJiYgdGhpcy5kcmFnVGFyZ2V0LnBhcmVudENoaWxkcmVuLmxlbmd0aCA+IDEpIHtcclxuICAgICAgICAgICAgY29uc3QgcGFyZW50Q2hpbGRyZW4gPSB0aGlzLmRyYWdUYXJnZXQucGFyZW50Q2hpbGRyZW47XHJcbiAgICAgICAgICAgIGNvbnN0IGFuZ2xlUGVyTm9kZSA9ICgyICogTWF0aC5QSSkgLyBwYXJlbnRDaGlsZHJlbi5sZW5ndGg7XHJcbiAgICAgICAgICAgIGNvbnN0IG9mZnNldCA9IHRoaXMubGF5ZXJSb3RhdGlvbnMuZ2V0KGRlcHRoKSB8fCAwO1xyXG4gICAgICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgucm91bmQob2Zmc2V0IC8gYW5nbGVQZXJOb2RlKTtcclxuICAgICAgICAgICAgaWYgKHN0ZXBzICE9PSAwKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBub3JtYWxpemVkU3RlcHMgPSAoKHN0ZXBzICUgcGFyZW50Q2hpbGRyZW4ubGVuZ3RoKSArIHBhcmVudENoaWxkcmVuLmxlbmd0aCkgJSBwYXJlbnRDaGlsZHJlbi5sZW5ndGg7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBtb3ZlZCA9IHBhcmVudENoaWxkcmVuLnNwbGljZSgwLCBub3JtYWxpemVkU3RlcHMpO1xyXG4gICAgICAgICAgICAgICAgcGFyZW50Q2hpbGRyZW4ucHVzaCguLi5tb3ZlZCk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmxheWVyUm90YXRpb25zLnNldChkZXB0aCwgb2Zmc2V0IC0gc3RlcHMgKiBhbmdsZVBlck5vZGUpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5kcmF3KCk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9XHJcbiAgICAgICAgdGhpcy5kcmFnVGFyZ2V0ID0gbnVsbDtcclxuICAgICAgICB0aGlzLnJvdGF0aW5nRGVwdGhPcklkeCA9IC0xO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFx1N0VEOFx1NTIzNlxyXG4gICAgcHVibGljIGRyYXcoKSB7XHJcbiAgICAgICAgaWYgKCF0aGlzLmN0eCB8fCB0aGlzLnJvb3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xyXG4gICAgICAgIHRoaXMuY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XHJcbiAgICAgICAgdGhpcy5jdHguZmlsbFN0eWxlID0gJyMxZTFlMmYnO1xyXG4gICAgICAgIHRoaXMuY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcclxuXHJcbiAgICAgICAgY29uc3QgdG90YWxSYWRpdXMgPSAzNTA7XHJcbiAgICAgICAgY29uc3QgcmFkaXVzU3RlcCA9IHRvdGFsUmFkaXVzIC8gdGhpcy5tYXhEZXB0aDtcclxuXHJcbiAgICAgICAgdGhpcy5jdHguc2F2ZSgpO1xyXG4gICAgICAgIHRoaXMuY3R4LnRyYW5zbGF0ZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSk7XHJcbiAgICAgICAgdGhpcy5jdHgucm90YXRlKHRoaXMucm90YXRpb24pO1xyXG4gICAgICAgIHRoaXMuY3R4LnRyYW5zbGF0ZSgtdGhpcy5jZW50ZXJYLCAtdGhpcy5jZW50ZXJZKTtcclxuXHJcbiAgICAgICAgdGhpcy50ZXh0Wm9uZXMgPSBbXTtcclxuICAgICAgICB0aGlzLmRyYXdBcmModGhpcy5yb290cywgMCwgMiAqIE1hdGguUEksIDAsIHJhZGl1c1N0ZXApO1xyXG4gICAgICAgIHRoaXMuY3R4LnJlc3RvcmUoKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBcdTkwMTJcdTVGNTJcdTdFRDhcdTUyMzZcdTVGMjdcclxuICAgIHByaXZhdGUgZHJhd0FyYyhcclxuICAgICAgICBub2RlczogSGVhZGluZ05vZGVbXSxcclxuICAgICAgICBzdGFydEFuZ2xlOiBudW1iZXIsXHJcbiAgICAgICAgZW5kQW5nbGU6IG51bWJlcixcclxuICAgICAgICBkZXB0aDogbnVtYmVyLFxyXG4gICAgICAgIHJhZGl1c1N0ZXA6IG51bWJlcixcclxuICAgICkge1xyXG4gICAgICAgIGlmIChub2Rlcy5sZW5ndGggPT09IDApIHJldHVybjtcclxuICAgICAgICBjb25zdCBpbm5lclJhZGl1cyA9IGRlcHRoICogcmFkaXVzU3RlcDtcclxuICAgICAgICBjb25zdCBvdXRlclJhZGl1cyA9IGlubmVyUmFkaXVzICsgcmFkaXVzU3RlcDtcclxuICAgICAgICBjb25zdCB0b3RhbEFuZ2xlID0gZW5kQW5nbGUgLSBzdGFydEFuZ2xlO1xyXG4gICAgICAgIGNvbnN0IGxheWVyT2Zmc2V0ID0gdGhpcy5sYXllclJvdGF0aW9ucy5nZXQoZGVwdGgpIHx8IDA7XHJcbiAgICAgICAgY29uc3QgYWRqdXN0ZWRTdGFydCA9IHN0YXJ0QW5nbGUgKyBsYXllck9mZnNldDtcclxuICAgICAgICBjb25zdCBhZGp1c3RlZEVuZCA9IGVuZEFuZ2xlICsgbGF5ZXJPZmZzZXQ7XHJcbiAgICAgICAgY29uc3QgYW5nbGVQZXJOb2RlID0gdG90YWxBbmdsZSAvIG5vZGVzLmxlbmd0aDtcclxuXHJcbiAgICAgICAgY29uc3QgdGhlbWVDb2xvcnMgPSB0aGlzLmdldFRoZW1lQ29sb3JzKCk7XHJcbiAgICAgICAgY29uc3Qgc3R5bGUgPSBnZXRDb21wdXRlZFN0eWxlKGRvY3VtZW50LmJvZHkpO1xyXG4gICAgICAgIGNvbnN0IGJnQ29sb3IgPSBzdHlsZS5nZXRQcm9wZXJ0eVZhbHVlKCctLWJhY2tncm91bmQtcHJpbWFyeScpLnRyaW0oKSB8fCAnIzFlMWUyZic7XHJcbiAgICAgICAgY29uc3QgdGV4dENvbG9yID0gc3R5bGUuZ2V0UHJvcGVydHlWYWx1ZSgnLS10ZXh0LW5vcm1hbCcpLnRyaW0oKSB8fCAnI2ZmZmZmZic7XHJcblxyXG4gICAgICAgIG5vZGVzLmZvckVhY2goKG5vZGUsIGkpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgYTEgPSBhZGp1c3RlZFN0YXJ0ICsgaSAqIGFuZ2xlUGVyTm9kZTtcclxuICAgICAgICAgICAgY29uc3QgYTIgPSBhMSArIGFuZ2xlUGVyTm9kZTtcclxuXHJcbiAgICAgICAgICAgIC8vIFx1N0VEOFx1NTIzNlx1NjI0N1x1NUY2MlxyXG4gICAgICAgICAgICB0aGlzLmN0eC5iZWdpblBhdGgoKTtcclxuICAgICAgICAgICAgdGhpcy5jdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBvdXRlclJhZGl1cywgYTEsIGEyKTtcclxuICAgICAgICAgICAgdGhpcy5jdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBpbm5lclJhZGl1cywgYTIsIGExLCB0cnVlKTtcclxuICAgICAgICAgICAgdGhpcy5jdHguY2xvc2VQYXRoKCk7XHJcblxyXG4gICAgICAgICAgICBjb25zdCBjb2xvckluZGV4ID0gZGVwdGggJSB0aGVtZUNvbG9ycy5sZW5ndGg7XHJcbiAgICAgICAgICAgIGNvbnN0IGZpbGxDb2xvciA9IHRoZW1lQ29sb3JzW2NvbG9ySW5kZXhdO1xyXG5cclxuICAgICAgICAgICAgaWYgKGRlcHRoID09PSAwKSB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5maWxsU3R5bGUgPSBmaWxsQ29sb3I7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5nbG9iYWxBbHBoYSA9IDAuOTtcclxuICAgICAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9IGZpbGxDb2xvcjtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4Lmdsb2JhbEFscGhhID0gMC43NTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgdGhpcy5jdHguZmlsbCgpO1xyXG4gICAgICAgICAgICB0aGlzLmN0eC5nbG9iYWxBbHBoYSA9IDEuMDtcclxuXHJcbiAgICAgICAgICAgIHRoaXMuY3R4LnN0cm9rZVN0eWxlID0gYmdDb2xvcjtcclxuICAgICAgICAgICAgdGhpcy5jdHgubGluZVdpZHRoID0gMS41O1xyXG4gICAgICAgICAgICB0aGlzLmN0eC5zdHJva2UoKTtcclxuXHJcbiAgICAgICAgICAgIGlmIChhbmdsZVBlck5vZGUgPiAwLjA1ICYmIG91dGVyUmFkaXVzIC0gaW5uZXJSYWRpdXMgPiAxMikge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgbWlkQW5nbGUgPSAoYTEgKyBhMikgLyAyO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgbWlkUmFkaXVzID0gKGlubmVyUmFkaXVzICsgb3V0ZXJSYWRpdXMpIC8gMjtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHdvcmxkWCA9IHRoaXMuY2VudGVyWCArIG1pZFJhZGl1cyAqIE1hdGguY29zKG1pZEFuZ2xlKTtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHdvcmxkWSA9IHRoaXMuY2VudGVyWSArIG1pZFJhZGl1cyAqIE1hdGguc2luKG1pZEFuZ2xlKTtcclxuXHJcbiAgICAgICAgICAgICAgICBjb25zdCBjb3NSID0gTWF0aC5jb3ModGhpcy5yb3RhdGlvbik7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBzaW5SID0gTWF0aC5zaW4odGhpcy5yb3RhdGlvbik7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBkeCA9IHdvcmxkWCAtIHRoaXMuY2VudGVyWDtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGR5ID0gd29ybGRZIC0gdGhpcy5jZW50ZXJZO1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgc2NyZWVuWCA9IHRoaXMuY2VudGVyWCArIGR4ICogY29zUiAtIGR5ICogc2luUjtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHNjcmVlblkgPSB0aGlzLmNlbnRlclkgKyBkeCAqIHNpblIgKyBkeSAqIGNvc1I7XHJcblxyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHguc2F2ZSgpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHgudHJhbnNsYXRlKHdvcmxkWCwgd29ybGRZKTtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LnJvdGF0ZShtaWRBbmdsZSArIE1hdGguUEkgLyAyKTtcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LmZvbnQgPSAnYm9sZCAxMnB4IFwiTWljcm9zb2Z0IFlhSGVpXCIsIFNpbUhlaSwgc2Fucy1zZXJpZic7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5maWxsU3R5bGUgPSB0ZXh0Q29sb3I7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcclxuICAgICAgICAgICAgICAgIHRoaXMuY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdHguZmlsbFRleHQobm9kZS50ZXh0LnN1YnN0cmluZygwLCA4KSwgMCwgMCk7XHJcbiAgICAgICAgICAgICAgICB0aGlzLmN0eC5yZXN0b3JlKCk7XHJcblxyXG4gICAgICAgICAgICAgICAgdGhpcy50ZXh0Wm9uZXMucHVzaCh7IHg6IHNjcmVlblgsIHk6IHNjcmVlblksIGRlcHRoLCBpbmRleDogaSwgbm9kZSB9KTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgaWYgKG5vZGUuY2hpbGRyZW4ubGVuZ3RoID4gMCkge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5kcmF3QXJjKG5vZGUuY2hpbGRyZW4sIGExLCBhMiwgZGVwdGggKyAxLCByYWRpdXNTdGVwKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH0pO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFx1ODNCN1x1NTNENlx1NEUzQlx1OTg5OFx1ODI3Mlx1NjU3MFx1N0VDNFxyXG4gICAgcHJpdmF0ZSBnZXRUaGVtZUNvbG9ycygpOiBzdHJpbmdbXSB7XHJcbiAgICAgICAgY29uc3Qgc3R5bGUgPSBnZXRDb21wdXRlZFN0eWxlKGRvY3VtZW50LmJvZHkpO1xyXG4gICAgICAgIGNvbnN0IGFjY2VudCA9IHN0eWxlLmdldFByb3BlcnR5VmFsdWUoJy0taW50ZXJhY3RpdmUtYWNjZW50JykudHJpbSgpIHx8ICcjN2Y2ZGYyJztcclxuICAgICAgICBjb25zdCB0ZXh0QWNjZW50ID0gc3R5bGUuZ2V0UHJvcGVydHlWYWx1ZSgnLS10ZXh0LWFjY2VudCcpLnRyaW0oKSB8fCBhY2NlbnQ7XHJcbiAgICAgICAgY29uc3QgYmcxID0gc3R5bGUuZ2V0UHJvcGVydHlWYWx1ZSgnLS1iYWNrZ3JvdW5kLXByaW1hcnknKS50cmltKCkgfHwgJyMxZTFlMmYnO1xyXG4gICAgICAgIGNvbnN0IGJnMiA9IHN0eWxlLmdldFByb3BlcnR5VmFsdWUoJy0tYmFja2dyb3VuZC1zZWNvbmRhcnknKS50cmltKCkgfHwgJyMyNTI1MzInO1xyXG4gICAgICAgIHJldHVybiBbXHJcbiAgICAgICAgICAgIGFjY2VudCxcclxuICAgICAgICAgICAgdGV4dEFjY2VudCxcclxuICAgICAgICAgICAgdGhpcy5hZGp1c3RDb2xvcihhY2NlbnQsIDAuOCksXHJcbiAgICAgICAgICAgIHRoaXMuYWRqdXN0Q29sb3IodGV4dEFjY2VudCwgMS4yKSxcclxuICAgICAgICAgICAgdGhpcy5hZGp1c3RDb2xvcihiZzIsIDEuMyksXHJcbiAgICAgICAgICAgIHRoaXMuYWRqdXN0Q29sb3IoYmcxLCAxLjUpLFxyXG4gICAgICAgIF07XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSBhZGp1c3RDb2xvcihjb2xvcjogc3RyaW5nLCBmYWN0b3I6IG51bWJlcik6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgcmdiTWF0Y2ggPSBjb2xvci5tYXRjaCgvcmdiYT9cXCgoXFxkKyksXFxzKihcXGQrKSxcXHMqKFxcZCspLyk7XHJcbiAgICAgICAgaWYgKHJnYk1hdGNoKSB7XHJcbiAgICAgICAgICAgIGxldCByID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKHBhcnNlSW50KHJnYk1hdGNoWzFdKSAqIGZhY3RvcikpO1xyXG4gICAgICAgICAgICBsZXQgZyA9IE1hdGgubWluKDI1NSwgTWF0aC5yb3VuZChwYXJzZUludChyZ2JNYXRjaFsyXSkgKiBmYWN0b3IpKTtcclxuICAgICAgICAgICAgbGV0IGIgPSBNYXRoLm1pbigyNTUsIE1hdGgucm91bmQocGFyc2VJbnQocmdiTWF0Y2hbM10pICogZmFjdG9yKSk7XHJcbiAgICAgICAgICAgIHJldHVybiBgcmdiKCR7cn0sICR7Z30sICR7Yn0pYDtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIGNvbG9yO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIFx1NTNDQ1x1NTFGQlx1N0YxNlx1OEY5MVx1NjgwN1x1OTg5OFxyXG4gICAgcHJvdGVjdGVkIGFzeW5jIGhhbmRsZURibENsaWNrKGU6IE1vdXNlRXZlbnQpOiBQcm9taXNlPHZvaWQ+IHtcclxuICAgICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XHJcbiAgICAgICAgY29uc3Qgc3ggPSB0aGlzLmNhbnZhcy53aWR0aCAvIHJlY3Qud2lkdGg7XHJcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLmNhbnZhcy5oZWlnaHQgLyByZWN0LmhlaWdodDtcclxuICAgICAgICBjb25zdCBteCA9IChlLmNsaWVudFggLSByZWN0LmxlZnQpICogc3g7XHJcbiAgICAgICAgY29uc3QgbXkgPSAoZS5jbGllbnRZIC0gcmVjdC50b3ApICogc3k7XHJcblxyXG4gICAgICAgIGxldCBoaXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGRlcHRoOiBudW1iZXI7IGluZGV4OiBudW1iZXI7IG5vZGU6IEhlYWRpbmdOb2RlIH0gfCBudWxsID0gbnVsbDtcclxuICAgICAgICBsZXQgbWluRGlzdCA9IDIwO1xyXG4gICAgICAgIGZvciAoY29uc3Qgem9uZSBvZiB0aGlzLnRleHRab25lcykge1xyXG4gICAgICAgICAgICBjb25zdCBkeCA9IHpvbmUueCAtIG14LCBkeSA9IHpvbmUueSAtIG15O1xyXG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xyXG4gICAgICAgICAgICBpZiAoZGlzdCA8IG1pbkRpc3QpIHtcclxuICAgICAgICAgICAgICAgIG1pbkRpc3QgPSBkaXN0O1xyXG4gICAgICAgICAgICAgICAgaGl0ID0gem9uZTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAoaGl0ICYmIGhpdC5ub2RlLmZpbGUgJiYgaGl0Lm5vZGUubGluZSAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IG5vZGUgPSBoaXQubm9kZTtcclxuICAgICAgICAgICAgY29uc3QgbmV3VGV4dCA9IGF3YWl0IHRoaXMucHJvbXB0Rm9yVGV4dChub2RlLnRleHQpO1xyXG4gICAgICAgICAgICBpZiAobmV3VGV4dCAhPT0gbnVsbCAmJiBuZXdUZXh0ICE9PSBub2RlLnRleHQpIHtcclxuICAgICAgICAgICAgICAgIG5vZGUudGV4dCA9IG5ld1RleHQ7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBwcmVmaXggPSAnIycucmVwZWF0KG5vZGUubGV2ZWwpO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgbmV3UmF3ID0gYCR7cHJlZml4fSAke25ld1RleHR9YDtcclxuICAgICAgICAgICAgICAgIGF3YWl0IHRoaXMudXBkYXRlSGVhZGluZ0luRmlsZShub2RlLmZpbGUhLCBub2RlLmxpbmUhLCBuZXdSYXcpO1xyXG4gICAgICAgICAgICAgICAgbm9kZS5yYXdMaW5lID0gbmV3UmF3O1xyXG4gICAgICAgICAgICAgICAgdGhpcy5kcmF3KCk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSBhc3luYyB1cGRhdGVIZWFkaW5nSW5GaWxlKGZpbGU6IFRGaWxlLCBsaW5lOiBudW1iZXIsIG5ld1Jhdzogc3RyaW5nKSB7XHJcbiAgICAgICAgY29uc3QgY29udGVudCA9IGF3YWl0IHRoaXMucGx1Z2luLmFwcC52YXVsdC5yZWFkKGZpbGUpO1xyXG4gICAgICAgIGNvbnN0IGxpbmVzID0gY29udGVudC5zcGxpdCgnXFxuJyk7XHJcbiAgICAgICAgaWYgKGxpbmUgPCAwIHx8IGxpbmUgPj0gbGluZXMubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgIG5ldyBOb3RpY2UoJ1x1ODg0Q1x1NTNGN1x1NjVFMFx1NjU0OFx1RkYwQ1x1NjVFMFx1NkNENVx1NjZGNFx1NjVCMCcpO1xyXG4gICAgICAgICAgICByZXR1cm47XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGxpbmVzW2xpbmVdID0gbmV3UmF3O1xyXG4gICAgICAgIGNvbnN0IG5ld0NvbnRlbnQgPSBsaW5lcy5qb2luKCdcXG4nKTtcclxuICAgICAgICBhd2FpdCB0aGlzLnBsdWdpbi5hcHAudmF1bHQubW9kaWZ5KGZpbGUsIG5ld0NvbnRlbnQpO1xyXG4gICAgICAgIG5ldyBOb3RpY2UoJ1x1NjgwN1x1OTg5OFx1NURGMlx1NjZGNFx1NjVCMCcpO1xyXG4gICAgfVxyXG5cclxuICAgIHByaXZhdGUgcHJvbXB0Rm9yVGV4dChjdXJyZW50OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcclxuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgbW9kYWwgPSBuZXcgRWRpdFRleHRNb2RhbCh0aGlzLnBsdWdpbi5hcHAsIGN1cnJlbnQsIHJlc29sdmUpO1xyXG4gICAgICAgICAgICBtb2RhbC5vcGVuKCk7XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcbn1cclxuXHJcbi8vIFx1ODNCN1x1NTNENlx1NjU4N1x1NEVGNlx1NjgwN1x1OTg5OFx1ODg0Q1x1RkYwOFx1NjQzQVx1NUUyNlx1NjU4N1x1NEVGNlx1NUYxNVx1NzUyOFx1RkYwOVxyXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZ2V0SGVhZGluZ3NGcm9tRmlsZShcclxuICAgIGZpbGU6IFRGaWxlLFxyXG4gICAgcGx1Z2luOiBMdW9wYW5JbnRlZ3JhdGVkUGx1Z2luXHJcbik6IFByb21pc2U8SGVhZGluZ1Jhd1tdPiB7XHJcbiAgICBjb25zdCBjYWNoZSA9IHBsdWdpbi5hcHAubWV0YWRhdGFDYWNoZS5nZXRGaWxlQ2FjaGUoZmlsZSk7XHJcbiAgICBjb25zdCBsaW5lcyA9IChhd2FpdCBwbHVnaW4uYXBwLnZhdWx0LnJlYWQoZmlsZSkpLnNwbGl0KCdcXG4nKTtcclxuICAgIGlmICghY2FjaGU/LmhlYWRpbmdzKSByZXR1cm4gW107XHJcbiAgICByZXR1cm4gY2FjaGUuaGVhZGluZ3MubWFwKGggPT4gKHtcclxuICAgICAgICBsZXZlbDogaC5sZXZlbCxcclxuICAgICAgICB0ZXh0OiBoLmhlYWRpbmcsXHJcbiAgICAgICAgbGluZTogaC5wb3NpdGlvbi5zdGFydC5saW5lLFxyXG4gICAgICAgIHJhdzogbGluZXNbaC5wb3NpdGlvbi5zdGFydC5saW5lXSxcclxuICAgICAgICBmaWxlOiBmaWxlLFxyXG4gICAgfSkpO1xyXG59Il0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUFBQSxtQkFLTzs7O0FDQUEsSUFBTSxtQkFBbUM7QUFBQSxFQUM1QyxlQUFlO0FBQUEsRUFDZixvQkFBb0I7QUFDeEI7QUFrQk8sSUFBTSxlQUEyQjtBQUFBLEVBQ3BDLFFBQVE7QUFBQSxJQUNKLEVBQUUsTUFBTSxnQkFBTSxPQUFPLENBQUMsVUFBSyxRQUFHLEVBQUU7QUFBQSxJQUNoQyxFQUFFLE1BQU0sZ0JBQU0sT0FBTyxDQUFDLGdCQUFNLGdCQUFNLGdCQUFNLGNBQUksRUFBRTtBQUFBLElBQzlDLEVBQUUsTUFBTSxnQkFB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WUFBTSxRQUFRLEdBQUcsaUJBQWlCLGlCQUFpQjtBQUNuRCxZQUFNLEtBQUssS0FBSyxFQUFFLFFBQVEsVUFBUTtBQTlGOUM7QUErRmdCLFlBQUksS0FBSyxnQkFBZ0IsZUFBTTtBQUMvQixjQUFNLGFBQWEsS0FBSyxhQUFhLFdBQVcsS0FBSyxLQUFLLGFBQWEsTUFBTTtBQUM3RSxZQUFJLENBQUMsV0FBWTtBQUNqQixjQUFNLGFBQWEsS0FBSyxJQUFJLGNBQWMscUJBQXFCLFlBQVksSUFBSSxVQUFVO0FBQ3pGLFlBQUksQ0FBQyxXQUFZO0FBQ2pCLGNBQU0sUUFBUSxLQUFLLElBQUksY0FBYyxhQUFhLFVBQVU7QUFDNUQsY0FBTSxjQUFjLCtCQUFPO0FBQzNCLFlBQUksQ0FBQyxZQUFhO0FBQ2xCLGNBQU0sT0FBTyx1QkFBdUIsV0FBVztBQUMvQyxZQUFJLENBQUMsS0FBTTtBQUNYLGNBQU0sWUFBWSxTQUFTLGNBQWMsS0FBSztBQUM5QyxZQUFJO0FBQUEsVUFDQTtBQUFBLFVBQVc7QUFBQSxVQUFNO0FBQUEsVUFBWTtBQUFBLFVBQzdCLE1BQU07QUFBQSxVQUFFO0FBQUEsVUFDUjtBQUFBLFVBQ0EsS0FBSyxTQUFTO0FBQUEsVUFDZCxLQUFLLFNBQVM7QUFBQSxRQUNsQjtBQUNBLG1CQUFLLGVBQUwsbUJBQWlCLGFBQWEsV0FBVztBQUFBLE1BQzdDLENBQUM7QUFBQSxJQUNMLENBQUM7QUFBQSxFQUNMO0FBQUEsRUFFQSxNQUFNLGVBQWU7QUFDakIsU0FBSyxXQUFXLE9BQU8sT0FBTyxDQUFDLEdBQUcsa0JBQWtCLE1BQU0sS0FBSyxTQUFTLENBQUM7QUFBQSxFQUM3RTtBQUFBLEVBRUEsTUFBTSxlQUFlO0FBQ2pCLFVBQU0sS0FBSyxTQUFTLEtBQUssUUFBUTtBQUFBLEVBQ3JDO0FBQUEsRUFFQSxzQkFBc0I7QUFDbEIsU0FBSyxnQkFBZ0IsUUFBUSxjQUFZO0FBQ3JDLGVBQVMsZ0JBQWdCLEtBQUssU0FBUztBQUN2QyxlQUFTLHFCQUFxQixLQUFLLFNBQVM7QUFDNUMsZUFBUyxLQUFLO0FBQUEsSUFDbEIsQ0FBQztBQUFBLEVBQ0w7QUFBQSxFQUVBLFdBQVc7QUFDUCxTQUFLLGdCQUFnQixRQUFRLE9BQUssRUFBRSxRQUFRLENBQUM7QUFDN0MsU0FBSyxnQkFBZ0IsTUFBTTtBQUFBLEVBQy9CO0FBQ0o7IiwKICAibmFtZXMiOiBbImltcG9ydF9vYnNpZGlhbiIsICJpbXBvcnRfb2JzaWRpYW4iLCAibmV3QW5nbGUiLCAiZGVsdGEiLCAiaW1wb3J0X29ic2lkaWFuIiwgImltcG9ydF9vYnNpZGlhbiIsICJzdGFydEFuZ2xlIiwgImVuZEFuZ2xlIiwgImxheWVyT2Zmc2V0IiwgImFkanVzdGVkU3RhcnQiLCAiYWRqdXN0ZWRFbmQiLCAidG90YWxBbmdsZSIsICJhbmdsZVBlck5vZGUiLCAibG9jYWxBbmdsZSIsICJpbmRleCIsICJmaWxlIiwgInJlbmRlcmVyIiwgImNoaWxkIl0KfQo=
