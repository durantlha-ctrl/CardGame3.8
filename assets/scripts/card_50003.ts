import * as cc from "cc";
import { cardNameOrId } from "./enum_type";
import card from "./card";
import { _duidie_view } from "./duidie_view";
import cardUtil from "./cardUtil";
import { NumberUtil } from "./NumberUtil";
import { _gameStateData } from "./gameDataManager";

const { ccclass } = cc._decorator;

/**
 * 50003 系列卡牌（兔子）。
 * 周期性产出大便；与 card_50001/50002 类似，单一产物。
 */
@ccclass
export default class card_50003 extends card {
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
        this.node.getChildByName("zhandouIcon").active = true;
    }

    stopBattle(...args: any[]): void {
        this.node.getChildByName("zhandouIcon").active = false;
    }

    start(...args: any[]): void {
        this.start_Time();
    }

    start_Time(...args: any[]): void {
        if (_duidie_view.jiesuan !== 1) {
            this.schedule(this.update_Time, 1);
        }
    }

    update_Time(...args: any[]): void {
        this.jump_time += 1;
        this.result_tme += 1;

        if (this.result_tme === this.result_max_time) {
            this.result_tme = 0;
            if (_gameStateData.is_pause === false) {
                _duidie_view.add_card(cardNameOrId.大便, this.node.position, NumberUtil.randomNum(1, 8));
            }
        }

        if (this.jump_time === this.jump_max_time) {
            this.jump_time = 0;
            if (this.is_jump && _gameStateData.is_pause === false) {
                cardUtil.jump(this, () => {});
            }
        }
    }

    stop_Time(...args: any[]): void {
        this.unschedule(this.update_Time);
    }
}
