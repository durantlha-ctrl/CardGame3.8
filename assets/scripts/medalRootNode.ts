import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import { _EventTargetMager } from "./EventTargetMager";
import { KEY } from "./KEY";

const { ccclass } = cc._decorator;

/**
 * 金币/勋章飞行容器。
 * 收到 updateMedalCount 事件时，从外侧均匀生成最多 30 个 medalNode 飞向 money_node。
 */
@ccclass
export default class medalRootNode extends cc.Component {
    onLoad(...args: any[]): void {
        this.node.zIndex = 9;
        _EventTargetMager.on(
            "updateMedalCount",
            (count: number, b: any, c: any) => {
                this.startAction(count, b, c);
            },
            this,
        );
    }

    start(...args: any[]): void {
    }

    /**
     * 触发金币飞行动画。
     * @param count 数量。66666 是占位/调试值，会跳过同步发金币事件。
     */
    startAction(count?: any, ...args: any[]): void {
        const target = this.node.getChildByName("money_node").getPosition();

        const intCount = Math.floor(count);
        if (intCount !== 66666) {
            this.scheduleOnce(() => {
                _EventTargetMager.emit("updateMoney", intCount);
            }, 0.4);
        }

        let amount = 30;
        if (intCount > 30) {
            amount = 30;
        }

        const angleStep = Math.floor(360 / amount);
        target.x -= 60;

        for (let i = 0; i < amount; i++) {
            _poolNodeMager.getPoolNode(KEY.poolName.medalNode, this.node, true, {
                endPos: target,
                angle: i * angleStep,
                index: i,
            });
        }
    }
}
