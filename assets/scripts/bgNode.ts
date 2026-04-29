import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 全屏背景节点：自动撑满当前窗口大小。
 */
@ccclass
export default class bgNode extends cc.Component {
    onLoad(): void {
        this.node
            .getComponent(cc.UITransform)
            .setContentSize(cc.view.getVisibleSize().width, cc.view.getVisibleSize().height);
    }

    start(): void {}
}
