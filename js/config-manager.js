
// 配置字段映射表：[JSON路径, 控件id, 触发事件类型]
// collectConfig（导出）与 applyConfig（导入）共用此表
// 新增控件只需在此加一行，导出/导入两侧同时生效
const FIELD_MAP = [
    // 尺寸（应用顺序：先自定义宽高，再切换尺寸档位）
    ['size.customWidth', 'customWidth'],
    ['size.customHeight', 'customHeight'],
    ['size.exportSize', 'exportSize', 'change'],

    // 图标
    ['icon.showCard', 'showCard', 'change'],
    ['icon.iconShape', 'cardShape', 'change'],
    ['icon.cardSize', 'iconSize'],
    ['icon.iconScale', 'imageScale'],
    ['icon.cardRadius', 'iconRadius'],
    ['icon.cardOpacity', 'glassOpacity'],
    ['icon.cardRotation', 'cardRotation'],
    ['icon.iconRotation', 'iconRotation'],
    ['icon.iconFollowCard', 'iconFollowCard'],
    ['icon.iconPositionX', 'iconPositionX'],
    ['icon.iconPositionY', 'iconPositionY'],

    // 背景（bgType 放最后应用，等参数就绪后再触发控件显隐重算）
    ['background.bgColor1', 'bgColor1'],
    ['background.bgColor2', 'bgColor2'],
    ['background.gradientAngle', 'gradientAngle'],
    ['background.meshScale', 'meshScale'],
    ['background.dotScale', 'dotScale'],
    ['background.waveCount', 'waveCount'],
    ['background.grainAmount', 'grainAmount'],
    ['background.popCount', 'popCount'],
    ['background.hexScale', 'hexScale'],
    ['background.peaksCount', 'peaksCount'],
    ['background.topoScale', 'topoScale'],
    ['background.paperCount', 'paperCount'],
    ['background.auroraScale', 'auroraScale'],
    ['background.highlightPosition', 'highlightPosition'],
    ['background.highlightWidth', 'highlightWidth'],
    ['background.bgImageScale', 'bgImageScale'],
    ['background.bgImageX', 'bgImageX'],
    ['background.bgImageY', 'bgImageY'],
    ['background.bgImageBlur', 'bgImageBlur'],
    ['background.edgeGlowColor', 'edgeGlowColor'],
    ['background.edgeGlow', 'edgeGlow'],
    ['background.edgeGlowSize', 'edgeGlowSize'],
    ['background.bgType', 'bgType', 'change'],

    // 文字（fontWeight 来自按钮，单独处理）
    ['text.fontFamily', 'fontFamily', 'change'],
    ['text.textColor', 'textColor'],
    ['text.fontSize', 'fontSize'],
    ['text.letterSpacing', 'letterSpacing'],
    ['text.textStroke', 'textStroke'],
    ['text.strokeColor', 'strokeColor'],
    ['text.strokeOpacity', 'strokeOpacity'],
    ['text.textShadow', 'textShadow'],
    ['text.shadowColor', 'shadowColor'],
    ['text.shadowOpacity', 'shadowOpacity'],
    ['text.textPosition', 'textPosition'],

    // 特效
    ['effects.glow', 'glow'],
    ['effects.insetDepth', 'insetDepth']
];

// 按 'a.b.c' 路径读取嵌套对象的值
const getPath = (obj, path) =>
    path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

// 按 'a.b.c' 路径写入嵌套对象的值
const setPath = (obj, path, value) => {
    const keys = path.split('.');
    const last = keys.pop();
    let cur = obj;
    keys.forEach(k => {
        if (cur[k] == null) cur[k] = {};
        cur = cur[k];
    });
    cur[last] = value;
};

export class ConfigManager {
    constructor() {
        this.init();
    }

    init() {
        const exportBtn = document.getElementById('exportConfigBtn');
        const importInput = document.getElementById('importConfigInput');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportConfig());
        }

        if (importInput) {
            importInput.addEventListener('change', (e) => this.importConfig(e));
        }
    }

    collectConfig() {
        const config = {};

        const getValue = (id) => {
            const el = document.getElementById(id);
            if (!el) return null;
            if (el.type === 'checkbox') return el.checked;
            return el.value;
        };

        FIELD_MAP.forEach(([path, id]) => {
            setPath(config, path, getValue(id));
        });

        // 特殊：字重来自按钮的 data-weight 属性
        const fontWeightBtn = document.getElementById('fontWeightToggle');
        setPath(config, 'text.fontWeight',
            fontWeightBtn ? fontWeightBtn.getAttribute('data-weight') : '400');

        return config;
    }

    exportConfig() {
        try {
            const config = this.collectConfig();
            const jsonStr = JSON.stringify(config, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const now = new Date();
            const date = now.toISOString().slice(0, 10);
            const time = now.toTimeString().slice(0, 8).replace(/:/g, '');
            const filename = `rsdld-cover-config-${date}-${time}.json`;
            
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            if (window.app) window.app.showToast('配置导出成功');
        } catch (e) {
            console.error('导出失败:', e);
            if (window.app) window.app.showToast('导出失败');
        }
    }

    importConfig(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const config = JSON.parse(e.target.result);
                this.applyConfig(config);
                if (window.app) window.app.showToast('配置导入成功');
            } catch (err) {
                console.error('导入配置解析失败:', err);
                if (window.app) window.app.showToast('配置文件格式错误');
            }
            event.target.value = '';
        };
        reader.readAsText(file);
    }

    applyConfig(config) {
        const applyValue = (id, value, eventType = 'input') => {
            const el = document.getElementById(id);
            if (!el || value === null || value === undefined) return;

            if (el.type === 'checkbox') {
                el.checked = value;
                el.dispatchEvent(new Event('change'));
            } else {
                el.value = value;
                el.dispatchEvent(new Event('input'));
                if (eventType === 'change') {
                    el.dispatchEvent(new Event('change'));
                }
            }
        };

        // 表驱动：只应用配置中存在的分组（保持与旧版 if(config.xxx) 相同行为）
        FIELD_MAP.forEach(([path, id, eventType]) => {
            const group = path.split('.')[0];
            if (config[group]) {
                applyValue(id, getPath(config, path), eventType);
            }
        });

        // 特殊：同步/独立旋转模式按钮
        if (config.icon) {
            const syncBtn = document.getElementById('rotateModeSync');
            const indBtn = document.getElementById('rotateModeInd');
            if (config.icon.iconFollowCard && syncBtn) syncBtn.click();
            else if (!config.icon.iconFollowCard && indBtn) indBtn.click();
        }

        // 特殊：加粗按钮（按 data-weight 对比后点击切换）
        if (config.text && config.text.fontWeight !== undefined) {
            const btn = document.getElementById('fontWeightToggle');
            if (btn) {
                const current = btn.getAttribute('data-weight');
                if (current !== config.text.fontWeight) {
                    btn.click();
                }
            }
        }

        if (window.renderer) window.renderer.render();
    }
}

window.configManager = new ConfigManager();
