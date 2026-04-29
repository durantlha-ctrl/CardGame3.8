import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import card from "./card";
import { _duidie_view } from "./duidie_view";
import { NumberUtil } from "./NumberUtil";
import { _gameStateData } from "./gameDataManager";
import { KEY } from "./KEY";

const { ccclass } = cc._decorator;

/**
 * 10021 系列卡牌（怪物入口/敌袭刷新）。
 *
 * 创建后挂一个 cardJinDu 进度条；进度走完后从配置 StrangeEntrance 里
 * 随机产出一波 GeneratedContent，然后销毁自身。
 */
@ccclass
export default class card_10021 extends card {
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
        const totalTime = 0.15 * _gameStateData.daySecond;

        _poolNodeMager.getPoolNode(KEY.poolName.cardJinDu, this.node, true, {
            maxTime: totalTime,
            callBack: () => {
                let entranceIndex = _duidie_view.rukou_index;
                if (entranceIndex > 8) {
                    entranceIndex = 8;
                }

                const config = _gameStateData.StrangeEntrance[entranceIndex];
                if (config && this.is_open === true) {
                    this.is_open = false;
                    const candidates = config.GeneratedContent;
                    const num = config.Number;
                    for (let i = 0; i < num; i++) {
                        const cardId = candidates[NumberUtil.randomNum(0, candidates.length - 1)];
                        _duidie_view.add_card(cardId, this.node.position, NumberUtil.randomNum(1, 8));
                    }
                    _duidie_view.rukou_index += 1;
                }
                this.onClose(1);
            },
        });
    }
}
