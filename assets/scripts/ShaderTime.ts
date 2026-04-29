import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 给当前节点 Sprite 的材质持续注入时间（timeTest）。
 * 每帧自增，超过 _max 后清零。
 */
@ccclass
export default class ShaderTime extends cc.Component {
    _material: any = null;
    _max: number = 1;
    _start: number = 0;

    update(dt: number): void {
        this._material = this.node.getComponent(cc.Sprite).getMaterial(0);
        if (this.node.active && this._material) {
            this._setShaderTime(dt);
        }
    }

    _setShaderTime(dt?: number): void {
        let t = this._start;
        if (t > (this as any).max) {
            t = 0;
        }
        t += 0.002;
        this._material.setProperty("timeTest", t);
        this._start = t;
    }
}
