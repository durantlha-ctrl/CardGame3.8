import * as cc from "cc";
import { cardNameOrId, card_type } from "./enum_type";
import card from "./card";
import { _duidie_view } from "./duidie_view";
import cardUtil from "./cardUtil";
import { NumberUtil } from "./NumberUtil";
import { _EventTargetMager } from "./EventTargetMager";
import { _gameStateData } from "./gameDataManager";

const { ccclass } = cc._decorator;

/**
 * 50001 系列卡牌（动物：鸡 / 牛 / 兔子）。
 *
 * - 周期性"跳动"动画（jump_time 计满 10s 触发，被合成/战斗时停）；
 * - 周期性"产蛋/牛奶/大便"产物（result_tme 计满 30s 触发，并按卡 ID 派生不同产出）；
 * - 战斗状态会切换 zhandouIcon、并广播 updateBatter 事件。
 */
@ccclass
export default class card_50001 extends card {
    is_jump: boolean = true;
    jump_time: number = 0;
    result_tme: number = 0;
    jump_max_time: number = 10;
    result_max_time: number = 30;

    touch_start(...args: any[]): void {
        this.stop_Time();
    }

    touch_end(...args: any[]): void {
        this.is_jump = true;
        if (this.cards[0].card_class.cradId === cardNameOrId.动物围栏) {
            this.is_jump = false;
        }
        this.start_Time();
    }

    startHeCheng(...args: any[]): void {
        this.is_jump = false;
    }

    cardHeChengResult(...args: any[]): void {
        this.is_jump = true;
    }

    startBattle(...args: any[]): void {
        this.is_jump = false;
        this.is_battle = true;
        this.node.getChildByName("zhandouIcon").active = true;
    }

    stopBattle(...args: any[]): void {
        this.stopAttack();
        this.is_jump = true;
        this.is_battle = false;

        if (this.battleTarget.length > 0) {
            _EventTargetMager.emit("updateBatter", this.batterId, this, true);
            this.battleTarget = [];
        }
        this.node.getChildByName("zhandouIcon").active = false;
    }

    start(...args: any[]): void {
        this.start_Time();
    }

    start_Time(...args: any[]): void {
        this.schedule(this.update_Time, 1);
    }

    update_Time(...args: any[]): void {
        if (this.card_class.Type === card_type.lantu) {
            return this.stop_Time();
        }

        if (_duidie_view.jiesuan === 1) {
            return;
        }

        this.jump_time += 1;
        this.result_tme += 1;

        if (
            this.result_tme === this.result_max_time &&
            (this.result_tme = 0, _gameStateData.is_pause === false && this.is_battle === false)
        ) {
            let drop = cardNameOrId.鸡蛋;
            if (this.card_class.cradId === cardNameOrId.牛) {
                drop = cardNameOrId.牛奶;
            } else if (this.card_class.cradId === cardNameOrId.兔子) {
                drop = cardNameOrId.大便;
            }
            _duidie_view.add_card(drop, this.node.position, NumberUtil.randomNum(1, 8));
        }

        if (this.jump_time === this.jump_max_time) {
            this.jump_time = 0;
            if (this.is_jump && _gameStateData.is_pause === false && this.cards.length <= 1) {
                cardUtil.jump(this, () => {});
            }
        }
    }

    stop_Time(...args: any[]): void {
        this.unschedule(this.update_Time);
    }
}
