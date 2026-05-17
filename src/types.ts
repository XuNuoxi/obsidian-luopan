export interface LuopanSettings {
    showTopMarker: boolean;
    showSectorDividers: boolean;
}

export const DEFAULT_SETTINGS: LuopanSettings = {
    showTopMarker: true,
    showSectorDividers: true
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