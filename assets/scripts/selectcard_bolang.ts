import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";
import { _EventTargetMager } from "./EventTargetMager";

const { ccclass } = cc._decorator;

/**
 * 选卡弹窗内的"波浪/选中圈"动画。
 * 与 card_bolang 类似，但允许从外部传入起始 time，并随时间逐帧加速到 0.07s。
 */
@ccclass
export default class selectcard_bolang extends winRootNode {
    index: number = 0;
    time: number = 0.07;
    num: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { time?: number }, ..._rest: any[]): void {
        if (args && args.time) {
            this.time = args.time;
        }
        this.index = 0;
        this.action();
    }

    onClose(_arg?: any, ..._rest: any[]): void {
        this.node.stopAllActions();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
        _EventTargetMager.on("clear_card_xuxian", this.onClose, this);
        this.node.setPosition(-11, -55);
        for (let i = 0; i < this.node.children.length; i++) {
            this.node.children[i].setScale(0.5, 0.5, 1);
        }
    }

    action(...args: any[]): void {
        this.node.runAction(
            cc.repeatForever(
                cc.sequence(
                    cc.delayTime(this.time),
                    cc.callFunc(() => {
                        this.node.children[this.index].active = false;
                        this.index += 1;
                        if (this.index > 7) {
                            this.index = 0;
                        }
                        this.node.children[this.index].active = true;
                        this.num += 1;

                        if (this.time > 0.07) {
                            this.time -= 0.01;
                        }
                        if (this.time < 0.07) {
                            this.time = 0.07;
                        }
                    }),
                ),
            ),
        );
    }
}
