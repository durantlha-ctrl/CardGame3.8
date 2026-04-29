// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";

const { ccclass, property } = cc._decorator;

/**
 * 飘字提示节点。
 * 在指定位置出现，向上飘 200px 同时渐隐 2 秒后回收。
 */
@ccclass
export default class tipNode2 extends cc.Component {
    @property(cc.Label)
    label: cc.Label = null;

    @property(cc.Node)
    bgNode: cc.Node = null;

    start(...args: any[]): void {
    }

    onOpen(args?: { pos?: cc.Vec2 | cc.Vec3; color?: cc.Color; str?: string }, ..._rest: any[]): void {
        if (args && args.pos) {
            this.node.position = args.pos as cc.Vec3;
        }
        if (args && args.color) {
            this.label.node.color = args.color;
        }
        this.bgNode.width = this.label.node.width + 150;
        this.startAction(this.endAction.bind(this));
        this.label.string = args.str;
    }

    startAction(callback?: () => void, ..._rest: any[]): void {
        this.node.opacity = 255;
        this.node.stopAllActions();
        this.node.runAction(
            cc.sequence(
                cc.spawn(cc.moveBy(2, 0, 200), cc.fadeOut(2)),
                cc.callFunc(() => {
                    if (callback) callback();
                }),
            ),
        );
    }

    endAction(...args: any[]): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }
}
