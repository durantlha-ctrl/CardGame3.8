import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";
import { _EventTargetMager } from "./EventTargetMager";
import { commonTool } from "./commonFunction";

const { ccclass } = cc._decorator;

/**
 * 卡牌"虚线选中框"动画节点。
 * 50 帧虚线动画 (xuxian/k_0..k_49) 按 0.1s 帧间隔循环。
 */
@ccclass
export default class card_xuxian extends winRootNode {
    index: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
        this.node.width = this.node.parent.width + 15;
        this.node.height = this.node.parent.height + 15;
        this.node.children[0].width = this.node.width;
        this.node.children[0].height = this.node.height;
        this.index = 0;

        this.node.runAction(
            cc.repeatForever(
                cc.sequence(
                    cc.delayTime(0.1),
                    cc.callFunc(() => {
                        this.index += 1;
                        if (this.index > 49) {
                            this.index = 0;
                        }
                        commonTool.updateSprite("xuxian/k_" + this.index, this.node.children[0]);
                    }),
                ),
            ),
        );
    }

    onClose(_arg?: any, ...args: any[]): void {
        this.node.stopAllActions();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
        _EventTargetMager.on("clear_card_xuxian", this.onClose, this);
    }
}
