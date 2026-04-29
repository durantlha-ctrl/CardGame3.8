// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";

const { ccclass, property } = cc._decorator;

/**
 * 居中提示气泡节点。
 * 弹出 -> 缩放到 1.2 -> 渐隐 -> 回收。
 */
@ccclass
export default class tipNode extends cc.Component {
    @property(cc.Label)
    label: cc.Label = null;

    @property(cc.Node)
    bgNode: cc.Node = null;

    time: number = 0;

    onLoad(...args: any[]): void {
    }

    start(...args: any[]): void {
    }

    onOpen(args?: { str?: string; time?: number }, ..._rest: any[]): void {
        if (args && args.str) {
            this.label.string = args.str;
        }
        this.time = 0.3;
        if (args && args.time) {
            this.time = args.time;
        }
        this.node.setPosition(cc.v2() as any);
        this.startAction(this.endAction.bind(this));
    }

    startAction(callback?: () => void, ..._rest: any[]): void {
        this.node.opacity = 255;
        this.node.setScale(0);
        this.node.stopAllActions();
        this.label.node.color = cc.color(255, 255, 255);

        this.scheduleOnce(() => {
            this.bgNode.width = this.label.node.width + 150;
        }, 0.1);

        cc.tween(this.node)
            .to(1, { scale: 1.2 }, { easing: "bounceOut", number: 2 } as any)
            .to(this.time, { opacity: 0 }, { easing: "sineIn", number: 2 } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    endAction(...args: any[]): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }
}
