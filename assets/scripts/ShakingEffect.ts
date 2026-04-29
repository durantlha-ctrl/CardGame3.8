import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 抖动 Shader 配置组件。
 * 把 textureTexelSize / speedFactor / strengthFactor 注入到当前节点
 * 上的所有 RenderComponent 材质里，由对应 Shader 自行解析。
 */
@ccclass
export default class ShakingEffect extends cc.Component {
    onLoad(): void {
        this._updateRenderComponentMaterial(0.05, 0.05);
    }

    _updateRenderComponentMaterial(speedFactor: number, strengthFactor: number): void {
        const texelSize = new cc.Vec4(
            1 / this.node.width,
            1 / this.node.height,
            this.node.width,
            this.node.height,
        );
        this.node.getComponents(cc.RenderComponent).forEach((render: any) => {
            const material = render.getMaterial(0);
            material.setProperty("textureTexelSize", texelSize);
            material.setProperty("speedFactor", speedFactor);
            material.setProperty("strengthFactor", strengthFactor);
            render.setMaterial(0, material);
        });
    }
}
