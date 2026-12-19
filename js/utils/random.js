/**
 * 伪随机数生成器（LCG）
 * （原先在 renderer.js 的 mesh/dots/pop/hex/topo 背景中重复内联了 4 次）
 * 特点：同 seed 产出相同序列 → 背景图案稳定可复现，不会帧间闪烁
 */

export function makeRng(seed) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}