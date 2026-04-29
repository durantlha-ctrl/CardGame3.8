import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";

const { ccclass } = cc._decorator;

/**
 * 卡牌"波浪/选中圈"动画节点。
 * 8 张子图按 0.07 秒帧间隔轮播，呈现波纹圈选效果。
 */
@ccclass
export default class card_bolang extends winRootNode {
    index: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
        this.index = 0;
        this.action();
    }

    onClose(_arg?: any, ...args: any[]): void {
        this.node.stopAllActions();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
    }

    action(...args: any[]): void {
        this.node.runAction(
            cc.repeatForever(
                cc.sequence(
                    cc.delayTime(0.07),
                    cc.callFunc(() => {
                        this.node.children[this.index].active = false;
                        this.index += 1;
                        if (this.index > 7) {
                            this.index = 0;
                        }
                        this.node.children[this.index].active = true;
                    }),
                ),
            ),
        );
    }
}
