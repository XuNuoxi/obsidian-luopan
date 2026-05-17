import { App, Modal } from 'obsidian';

export class EditTextModal extends Modal {
    private current: string;
    private resolve: (value: string | null) => void;
    private inputEl!: HTMLInputElement;

    constructor(app: App, current: string, resolve: (value: string | null) => void) {
        super(app);
        this.current = current;
        this.resolve = resolve;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h3', { text: '编辑罗盘文字' });
        this.inputEl = contentEl.createEl('input', { value: this.current });
        this.inputEl.style.width = '100%';
        const buttonDiv = contentEl.createDiv({ cls: 'modal-button-container' });
        const saveBtn = buttonDiv.createEl('button', { text: '保存' });
        saveBtn.addEventListener('click', () => {
            this.resolve(this.inputEl.value);
            this.close();
        });
        const cancelBtn = buttonDiv.createEl('button', { text: '取消' });
        cancelBtn.addEventListener('click', () => {
            this.resolve(null);
            this.close();
        });
    }

    onClose() {
        this.contentEl.empty();
    }
}

export class InputModal extends Modal {
    private prompt: string;
    private defaultValue: string;
    private resolve: (value: string | null) => void;
    private inputEl!: HTMLInputElement;

    constructor(app: App, prompt: string, defaultValue: string, resolve: (value: string | null) => void) {
        super(app);
        this.prompt = prompt;
        this.defaultValue = defaultValue;
        this.resolve = resolve;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h3', { text: this.prompt });
        this.inputEl = contentEl.createEl('input', { type: 'text', value: this.defaultValue });
        this.inputEl.style.width = '100%';
        const buttonDiv = contentEl.createDiv({ style: 'margin-top: 1em; display: flex; gap: 1em;' });
        const okBtn = buttonDiv.createEl('button', { text: '确定' });
        okBtn.addEventListener('click', () => {
            this.resolve(this.inputEl.value);
            this.close();
        });
        const cancelBtn = buttonDiv.createEl('button', { text: '取消' });
        cancelBtn.addEventListener('click', () => {
            this.resolve(null);
            this.close();
        });
    }

    onClose() { this.contentEl.empty(); }
}