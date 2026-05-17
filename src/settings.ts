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
        containerEl.createEl('h2', { text: '罗盘插件设置' });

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
    }
}