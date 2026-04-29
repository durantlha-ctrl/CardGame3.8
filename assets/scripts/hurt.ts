// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { _poolNodeMager } from "./poolNodeMager";

const { ccclass, property } = cc._decorator;

/**
 * 战斗伤害飘字。
 * - hurt > 0 显示红色 "-N"，否则显示白色 "miss"。
 * - 1 秒内向上飘 50px 后回收。
 */
@ccclass
export default class hurt extends winRootNode {
    @property(cc.Label)
    num: cc.Label = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { hurt: number; str?: any }, ..._rest: any[]): void {
        this.node.active = true;
        this.node.x = 0;
        this.node.y = 60;

        let text = "miss";
        let color = cc.color(255, 255, 255);
        if (args && args.hurt > 0) {
            color = cc.color(255, 0, 0);
            text = "-" + args.hurt;
        }

        this.num.node.color = color;
        this.num.string = text;

        cc.tween(this.node)
            .by(1, { y: 50 }, { easing: "expoOut" } as any)
            .call(() => {
                this.onClose(1);
            })
            .start();
    }

    onClose(...args: any[]): void {
        this.unscheduleAllCallbacks();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
    }
}
