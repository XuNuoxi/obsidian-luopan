// src/settings.ts
import { App, PluginSettingTab, Setting } from 'obsidian';
import type LuopanIntegratedPlugin from './main';

export class LuopanSettingTab extends PluginSettingTab {
    plugin: LuopanIntegratedPlugin;

    constructor(app: App, plugin: LuopanIntegratedPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.createEl('h2', { text: '罗盘与旭日图设置' });

        // 顶部参考刻线
        new Setting(containerEl)
            .setName('显示顶部参考刻线')
            .setDesc('从圆心到正上方绘制一条细线（不随罗盘旋转）')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showTopMarker)
                .onChange(async (value) => {
                    this.plugin.settings.showTopMarker = value;
                    await this.plugin.saveSettings();
                    this.plugin.refreshAllRenderers();
                }));

        // 扇区分割线
        new Setting(containerEl)
            .setName('显示扇区分界线')
            .setDesc('在每个扇区之间绘制很虚的半透明径向细线')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showSectorDividers)
                .onChange(async (value) => {
                    this.plugin.settings.showSectorDividers = value;
                    await this.plugin.saveSettings();
                    this.plugin.refreshAllRenderers();
                }));

        // 扇区不透明度
        new Setting(containerEl)
            .setName('扇区不透明度')
            .setDesc('数值越低越透明')
            .addSlider(slider => slider
                .setLimits(0.1, 1.0, 0.05)
                .setValue(this.plugin.settings.sectorOpacity)
                .onChange(async (value) => {
                    this.plugin.settings.sectorOpacity = value;
                    await this.plugin.saveSettings();
                    this.plugin.refreshAllRenderers();
                }));

        // 文字颜色（调色板）
        new Setting(containerEl)
            .setName('文字颜色')
            .setDesc('所有盘面文字的全局颜色')
            .addColorPicker(picker => picker
                .setValue(this.plugin.settings.textColor)
                .onChange(async (value) => {
                    this.plugin.settings.textColor = value;
                    await this.plugin.saveSettings();
                    this.plugin.refreshAllRenderers();
                }));

        // 自定义盘面颜色（调色板）
        new Setting(containerEl)
            .setName('自定义盘面颜色')
            .setDesc('覆盖默认配色，留空则使用原始颜色')
            .addColorPicker(picker => picker
                .setValue(this.plugin.settings.customSectorColor || '') // 空字符串表示不覆盖
                .onChange(async (value) => {
                    this.plugin.settings.customSectorColor = value;
                    await this.plugin.saveSettings();
                    this.plugin.refreshAllRenderers();
                }));
    }
}