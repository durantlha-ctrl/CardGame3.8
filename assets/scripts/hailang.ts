import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";
import { NumberUtil } from "./NumberUtil";
import { commonTool } from "./commonFunction";

const { ccclass } = cc._decorator;

/**
 * 海浪节点。
 * 6 张海面图（海面/hm0001..hm0006）按 0.3s 一帧循环。
 */
@ccclass
export default class hailang extends winRootNode {
    index: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
    }

    onClose(_arg?: any, ...args: any[]): void {
        this.node.stopAllActions();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
        this.index = NumberUtil.randomNum(1, 6);
        commonTool.updateSprite("海面/hm000" + this.index, this.node);

        this.node.runAction(
            cc.repeatForever(
                cc.sequence(
                    cc.delayTime(0.3),
                    cc.callFunc(() => {
                        this.index += 1;
                        if (this.index > 6) {
                            this.index = 1;
                        }
                        commonTool.updateSprite("海面/hm000" + this.index, this.node);
                    }),
                ),
            ),
        );
    }
}
