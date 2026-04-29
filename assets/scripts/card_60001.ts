import * as cc from "cc";
import { NumberUtil } from "./NumberUtil";
import card from "./card";

const { ccclass } = cc._decorator;

/**
 * 60001 系列卡牌（金币箱子）。
 * 在被合成 num 次后，把 is_openJinBei 翻成 true，由外层广播奖励逻辑。
 */
@ccclass
export default class card_60001 extends card {
    num: number = 1;
    count: number = 0;
    is_openJinBei: boolean = false;

    touch_start(...args: any[]): void {
    }

    touch_end(...args: any[]): void {
    }

    startHeCheng(...args: any[]): void {
    }

    cardHeChengResult(success?: any, ...args: any[]): void {
        if (success) {
            this.count += 1;
            if (this.num === this.count) {
                this.is_openJinBei = true;
                console.log("哈喽给我");
            }
        }
    }

    startBattle(...args: any[]): void {
    }

    stopBattle(...args: any[]): void {
    }

    start(...args: any[]): void {
        this.num = NumberUtil.randomNum(1, 4);
        this.is_openJinBei = false;
        console.log("我居然真的进来了");
    }
}
