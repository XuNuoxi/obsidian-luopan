export interface LuopanSettings {
    showTopMarker: boolean;
    showSectorDividers: boolean;
    // 新增：扇区填充不透明度 (0-1)
    sectorOpacity: number;
    // 新增：文字颜色（支持 hex 或 css 颜色字符串）
    textColor: string;
    // 新增：自定义盘面颜色（若为空，则使用图层自带的颜色或主题色）
    customSectorColor: string;
}

export const DEFAULT_SETTINGS: LuopanSettings = {
    showTopMarker: true,
    showSectorDividers: true,
    sectorOpacity: 0.65,            // 默认较高透明度
    textColor: '#ffffff',           // 默认白色文字
    customSectorColor: '',          // 默认空，即使用各自逻辑
};

export interface LuopanLayer {
    name: string;
    items: string[];
    color?: string;
    radius?: number;
    fontSize?: number;
}

export interface LuopanData {
    layers: LuopanLayer[];
    centerText?: string;
    baseRadius?: number;
    radiusStep?: number;
    _format?: 'simple' | 'json';
}

export const DEFAULT_DATA: LuopanData = {
    layers: [
        { name: "两仪", items: ["阴", "阳"] },
        { name: "四象", items: ["老阳", "少阴", "少阳", "老阴"] },
        { name: "八卦", items: ["☰", "☴", "☵", "☶", "☷", "☳", "☲", "☱"] }
    ],
    centerText: "",
    baseRadius: 100,
    radiusStep: 45,
    _format: 'simple'
};