// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";

const { ccclass, property } = cc._decorator;

/**
 * 顶部下拉再回弹的提示节点。
 * 从 y=1500 落到屏幕中上方，停留 1 秒后再回到原位，回收。
 */
@ccclass
export default class tipNode3 extends cc.Component {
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
        this.node.y = 1500;
        if (args && args.str) {
            this.label.string = args.str;
        }
        this.time = 0.3;
        if (args && args.time) {
            this.time = args.time;
        }
        this.startAction(this.endAction.bind(this));
    }

    startAction(callback?: () => void, ..._rest: any[]): void {
        this.scheduleOnce(() => {
            this.bgNode.width = this.label.node.width + 150;
        }, 0.1);

        const startPos = this.node.position;
        const targetPos = cc.v3(0, cc.view.getVisibleSize().height / 2 - 75);

        cc.tween(this.node)
            .to(1, { position: targetPos }, { easing: "quartOut", number: 2 } as any)
            .delay(1)
            .to(1, { position: startPos }, { easing: "quartIn", number: 2 } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    endAction(...args: any[]): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }
}
