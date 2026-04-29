import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import { cardNameOrId } from "./enum_type";
import card from "./card";
import cardUtil from "./cardUtil";
import { KEY } from "./KEY";

const { ccclass } = cc._decorator;

/**
 * 80010 系列卡牌（炸弹/手雷）。
 * 倒计时 10 秒后调用 cardUtil.baozha 触发爆炸；炸弹半径翻倍。
 */
@ccclass
export default class card_80010 extends card {
    is_open: boolean = true;

    touch_start(...args: any[]): void {
    }

    touch_end(...args: any[]): void {
    }

    startHeCheng(...args: any[]): void {
    }

    cardHeChengResult(...args: any[]): void {
    }

    startBattle(...args: any[]): void {
    }

    stopBattle(...args: any[]): void {
    }

    start(...args: any[]): void {
        this.node.runAction(
            cc.repeatForever(
                cc.sequence(
                    cc.moveBy(0.03, cc.v2(4, 4)),
                    cc.moveBy(0.03, cc.v2(-4, -4)),
                    cc.moveBy(0.03, cc.v2(4, 4)),
                    cc.moveBy(0.03, cc.v2(-4, -4)),
                ),
            ),
        );

        _poolNodeMager.getPoolNode(KEY.poolName.cardJinDu, this.node, true, {
            maxTime: 10,
            callBack: () => {
                let radius = 396;
                if (this.card_class.cradId === cardNameOrId.炸弹) {
                    radius *= 2;
                }
                cardUtil.baozha(this.node.position, radius, 200);
            },
        });
    }
}
