/**
 * SVG 规范化工具
 * 解析 SVG 的 viewBox/width/height，重写宽高属性并转为 dataURL
 * （原先此逻辑在 image-handler.js 中重复了 3 次，统一抽到这里）
 */

export function normalizeSvg(svgText) {
    let widthPx = 0, heightPx = 0;

    // 优先从 viewBox 取宽高
    const vb = svgText.match(
        /viewBox=["']\s*([\d.+-]+)\s+([\d.+-]+)\s+([\d.+-]+)\s+([\d.+-]+)\s*["']/i
    );
    if (vb) {
        widthPx = parseFloat(vb[3]) || 0;
        heightPx = parseFloat(vb[4]) || 0;
    }

    // viewBox 无效时回退到 width/height 属性，再不行给默认 512
    if (!(widthPx > 0 && heightPx > 0)) {
        const w = svgText.match(/width=["']([^"']+)["']/i);
        const h = svgText.match(/height=["']([^"']+)["']/i);
        const num = v => {
            const m = String(v || '').match(/([\d.]+)/);
            return m ? parseFloat(m[1]) : 0;
        };
        widthPx = num(w && w[1]) || 512;
        heightPx = num(h && h[1]) || 512;
    }

    // 移除原 width/height 属性，写入解析出的数值（保证 canvas 绘制比例正确）
    let fixedSvg = svgText;
    fixedSvg = fixedSvg
        .replace(/\swidth=["'][^"']*["']/i, '')
        .replace(/\sheight=["'][^"']*["']/i, '');
    fixedSvg = fixedSvg.replace(/<svg\b([^>]*)>/i, (m, attr) => {
        return `<svg${attr} width="${Math.round(widthPx)}" height="${Math.round(heightPx)}">`;
    });

    const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fixedSvg);
    return { dataUrl, width: widthPx, height: heightPx };
}