import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import card from "./card";

/**
 * cradId = 10001（动物围栏）。基础卡牌行为，几乎全部沿用父类。
 */
@ccclass
export default class card_10001 extends card {
    touch_start(...args: any[]): void {}
    touch_end(...args: any[]): void {}
    startHeCheng(...args: any[]): void {}
    cardHeChengResult(...args: any[]): void {}
    startBattle(...args: any[]): void {}
    stopBattle(...args: any[]): void {}

    start(): void {
        console.log("我居然真的进来了");
    }
}
