import * as cc from "cc";
import { cardNameOrId } from "./enum_type";
import card from "./card";
import { _duidie_view } from "./duidie_view";

const { ccclass } = cc._decorator;

/**
 * 10006 系列卡牌（金币袋）。
 * 点击短按时按 Price 释放最多 5 个金币卡。
 */
@ccclass
export default class card_10006 extends card {
    touch_start(...args: any[]): void {
    }

    touch_end(...args: any[]): void {
        this.on_cardItembtn();
    }

    startHeCheng(...args: any[]): void {
    }

    cardHeChengResult(...args: any[]): void {
    }

    startBattle(...args: any[]): void {
    }

    stopBattle(...args: any[]): void {
    }

    /** 短按拾起：消耗 Price，最多产出 5 个金币卡。 */
    on_cardItembtn(...args: any[]): void {
        if (this.node.position.sub(this.startPos).mag() < 30) {
            const price = this.card_class.Price;
            let count = 5;
            if (price < 5) {
                count = price;
            }
            this.updateDataAttr("Price", -1 * count);
            if (count > 0) {
                this.cardItemOpen(count);
            }
        }
    }

    /** 按 0.4 秒一次的间隔批量产出金币。 */
    cardItemOpen(count?: number, ...args: any[]): void {
        for (let i = 0; i < count; i++) {
            this.scheduleOnce(() => {
                _duidie_view.add_card(cardNameOrId.金币, this.node.position, 11, 1);
            }, 0.4 * i);
        }
    }
}
