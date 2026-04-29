import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 把当前节点及子节点上所有 cc.Label 的 fontFamily 统一设置成本组件的 fontFamily。
 * 仅当 Label 没有自定义字体资源（font）时才会生效。
 */
@ccclass
export default class SetFontFamilyOfAllLabels extends cc.Component {
    @property
    fontFamily: string = "";

    onLoad(): void {
        const labels = this.node.getComponentsInChildren(cc.Label);
        for (let i = 0; i < labels.length; i++) {
            const label = labels[i];
            if (!label.font) {
                label.fontFamily = this.fontFamily;
            }
        }
    }
}

export { SetFontFamilyOfAllLabels };
