import "./cocos24-compat";
import * as cc from "cc";
import { _duidie_view } from "./duidie_view";
import { cardItem_class as cardItem_class_def } from "./classManger";
import { KEY } from "./KEY";
import card from "./card";
import { _audioMager } from "./audioMager";
import { _gameStateData } from "./gameDataManager";
import { NumberUtil } from "./NumberUtil";
import { _EventTargetMager } from "./EventTargetMager";
import platfrom_fun from "./platfrom_fun";
import { commonTool } from "./commonFunction";
import { cardNameOrId, card_type } from "./enum_type";
import cardUtil from "./cardUtil";

const { ccclass, property } = cc._decorator;

/**
 * 卡包/资源箱节点（点击后掉出 cardId_array 中的卡）。
 * 复用 card 基类的拖动/放置逻辑，新增"打开掉落"流程：
 * - onOpen 设置 id / 位置 / 图标，并按 cardItemId 计算掉落列表（initData）；
 * - on_cardItembtn 触发依次掉卡（cardItemOpen），全部掉完后等待 0.5 秒可重置；
 * - on_shuaxin 看广告刷新整个卡包内容。
 */
@ccclass
export default class cardItem extends card {
    @property(cc.Label)
    cardNum: any = null;

    @property(cc.Node)
    card_icon: any = null;
    cardItem_class: any = new cardItem_class_def();
    cardId_array: any = [];
    card_num: any = 0;
    result: any = [];
    cardNodes: any = [];
    lantu_array: any = [];
    is_lantu: any = false;
    isbtn: any = true;
    shauxin: any = false;

    touch_start(...args: any[]) {
    }

    touch_end(...args: any[]) {
        this.on_cardItembtn()
    }

    startHeCheng(...args: any[]) {
    }

    cardHeChengResult(...args: any[]) {
    }

    startBattle(...args: any[]) {
    }

    stopBattle(...args: any[]) {
    }

    inint(...args: any[]) {
    }

    onOpen(e?: any, ...args: any[]) {
        this.node.active = true;
        this.id = e.id;
        this.node_on();
        this.node.getChildByName("effect").active = false;

        if (e.position) {
            this.node.position = e.position;
        }
        if (e.result) {
            this.result = e.result;
        }
        if (e.cardItemId || e.cardItemId === 0) {
            this.cardItem_class.cardItemId = parseInt(e.cardItemId);
        }

        _audioMager.playAudioEff("diaoluo_0" + NumberUtil.randomNum(1, 5));

        if (e.is_move) {
            this.is_enable = false;
            cc.tween(this.node).to(0.3, {
                y: 210
            }, {
                easing: "sineOut"
            }).call(() => {
                this.is_enable = true;
                this.paichiActionOpen(true);
            }).start();
        }

        this.initData();

        let iconName = _gameStateData.CardAttri[this.cardItem_class.cardItemId + ""].CardName;
        if (this.cardItem_class.cardItemId === 8) {
            iconName = "一个新的世界";
        } else if (this.cardItem_class.cardItemId === 9) {
            iconName = "renwujiangli";
        }
        commonTool.updateSprite("cardItem/" + iconName, this.card_icon);
    }

    onClose(...args: any[]) {
        this.is_lantu = false;
        this.card_num = 0;
        this.node.stopAllActions();
        this.node_off();
        _EventTargetMager.off("clear_cardItem", this.clear_cardItem, this);
        this.node.active = false;
        this.node.destroy();
    }

    onClear(...args: any[]) {
        throw new Error("Method not implemented.")
    }

    clear_cardItem(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = 0;
        }
        if (e === this.id || this.shauxin) {
            return;
        }

        if (this.cardId_array.length > 0) {
            for (let i = 0; i < this.cardId_array.length; i++) {
                if (this.cardId_array[i] === cardNameOrId.村民) {
                    _duidie_view.cunminOpen = true;
                    _EventTargetMager.emit("updateRenWuList", 116);
                }
            }
        }
        this.onClose(1);
    }

    randomCrad(e?: any, t?: any, a?: any, ...args: any[]) {
        if (a === undefined) {
            a = 1;
        }

        for (let i = 0; i < t; i++) {
            const randomCardId = e[NumberUtil.randomNum(0, e.length - 1)];
            if (randomCardId === 0) {
                const lantuCards = cardUtil.randomLantu(a);
                this.lantu_array = lantuCards;
                for (let j = 0; j < lantuCards.length; j++) {
                    this.cardId_array.push(lantuCards[j]);
                }
                continue;
            }
            this.cardId_array.push(randomCardId);
        }
    }

    initData1(...args: any[]) {
        const config = _gameStateData.CardAttri[this.cardItem_class.cardItemId];
        this.copyCardItemConfig(config);
        this.cardId_array = [];

        let baseCards = [cardNameOrId.浆果丛, cardNameOrId.岩石, cardNameOrId.树];
        let secondCards = [cardNameOrId.木头, cardNameOrId.石头, cardNameOrId.树枝, cardNameOrId.燧石, cardNameOrId.大便, cardNameOrId.金币, 0];
        let thirdCards = [cardNameOrId.木头, cardNameOrId.石头, cardNameOrId.树枝, cardNameOrId.燧石, cardNameOrId.大便, cardNameOrId.金币, 0];

        switch (this.cardItem_class.cardItemId) {
            case 0: {
                const candidates = [];
                const itemIds = _gameStateData.CardAttri[this.cardItem_class.cardItemId + ""].ItemID;
                let totalRate = 0;
                for (let i = 0; i < itemIds.length; i++) {
                    candidates.push(_gameStateData.CardItemAttr[itemIds[i] + ""]);
                    totalRate += _gameStateData.CardItemAttr[itemIds[i] + ""].Rate;
                }
                for (let i = 0; i < this.cardItem_class.Number; i++) {
                    const randomValue = Math.random() * totalRate;
                    let currentRate = 0;
                    for (let j = 0; j < candidates.length; j++) {
                        currentRate += candidates[j].Rate;
                        if (randomValue >= currentRate) {
                            continue;
                        }
                        this.lantu_array = cardUtil.randomLantu();
                        if (parseInt(candidates[j].CardID) === cardNameOrId.小老鼠) {
                            candidates[j].CardID = cardNameOrId.木头;
                        }
                        if (candidates[j].CardID == 0) {
                            this.cardId_array.push(this.lantu_array[0]);
                        } else {
                            this.cardId_array.push(candidates[j].CardID);
                        }
                        break;
                    }
                }
                break;
            }
            case 1:
                secondCards = [cardNameOrId.木头, cardNameOrId.石头, cardNameOrId.树枝, cardNameOrId.燧石, cardNameOrId.大便, cardNameOrId.金币, 0];
                this.randomCrad(baseCards, 3);
                this.randomCrad(secondCards, 1);
                break;
            case 2:
                secondCards = [cardNameOrId.浆果, cardNameOrId.苹果, cardNameOrId.生肉, cardNameOrId.胡萝卜];
                thirdCards = [cardNameOrId.鸡, cardNameOrId.牛, cardNameOrId.兔子, cardNameOrId.土壤, 0];
                this.randomCrad(baseCards, 2);
                this.randomCrad(secondCards, 1);
                this.randomCrad(thirdCards, 1);
                break;
            case 3:
                secondCards = [cardNameOrId.浆果, cardNameOrId.苹果, cardNameOrId.生肉, cardNameOrId.胡萝卜];
                thirdCards = [cardNameOrId.蘑菇, cardNameOrId.洋葱, cardNameOrId.鸡蛋, cardNameOrId.牛奶, cardNameOrId.马铃薯, 0];
                this.randomCrad(baseCards, 1);
                this.randomCrad(secondCards, 1);
                this.randomCrad(thirdCards, 1);
                break;
            case 4:
                secondCards = [cardNameOrId.木板, cardNameOrId.砖, cardNameOrId.铁矿, 0];
                this.randomCrad(baseCards, 3);
                this.randomCrad(secondCards, 1);
                break;
            case 5:
                secondCards = [cardNameOrId.木头, cardNameOrId.石头, cardNameOrId.树枝, cardNameOrId.燧石, cardNameOrId.大便, cardNameOrId.金币];
                thirdCards = [cardNameOrId.山, cardNameOrId.森林, cardNameOrId.平原, cardNameOrId.古村落, 0];
                this.randomCrad(baseCards, 1);
                this.randomCrad(secondCards, 1);
                this.randomCrad(thirdCards, 1);
                break;
            case 6:
                baseCards = [cardNameOrId.浆果丛, cardNameOrId.岩石, cardNameOrId.树, cardNameOrId.铁矿床];
                secondCards = [cardNameOrId.木板, cardNameOrId.砖, cardNameOrId.铁矿, 0];
                this.randomCrad(baseCards, 3);
                this.randomCrad(secondCards, 1);
                break;
            case 7:
                baseCards = [cardNameOrId.浆果丛, cardNameOrId.岩石, cardNameOrId.树];
                secondCards = [cardNameOrId.浆果, cardNameOrId.苹果, cardNameOrId.生肉, cardNameOrId.胡萝卜];
                thirdCards = [cardNameOrId.鸡, cardNameOrId.牛, cardNameOrId.兔子, cardNameOrId.土壤, 0];
                this.randomCrad(baseCards, 2);
                this.randomCrad(secondCards, 1);
                this.randomCrad(thirdCards, 1);
                break;
            case 8:
                this.cardId_array = [30006, cardNameOrId.浆果丛, cardNameOrId.岩石, cardNameOrId.木头, cardNameOrId.金币];
                break;
            case 9:
                if (this.result.length > 0) {
                    this.cardId_array = [];
                    for (let i = 0; i < this.result.length; i++) {
                        const item = this.result[i];
                        for (let j = 0; j < item[1]; j++) {
                            this.cardId_array.push(parseInt(item[0]));
                        }
                    }
                }
                break;
        }

        this.cardNum.string = this.cardId_array.length + "";
        if (!_duidie_view.cunminOpen && _duidie_view.cardItemNum >= 5 && this.cardItem_class.cardItemId < 8) {
            this.cardId_array[0] = 30006;
        }
        this.enableCardChildren();
    }

    initData(...args: any[]) {
        if (this.cardItem_class.cardItemId !== 8) {
            const config = _gameStateData.CardAttri[this.cardItem_class.cardItemId + ""];
            this.copyCardItemConfig(config);
            this.cardId_array = [];

            const candidates = [];
            const itemIds = config.ItemID;
            let totalRate = 0;
            for (let i = 0; i < itemIds.length; i++) {
                candidates.push(_gameStateData.CardItemAttr[itemIds[i] + ""]);
                totalRate += _gameStateData.CardItemAttr[itemIds[i] + ""].Rate;
            }

            for (let i = 0; i < this.cardItem_class.Number; i++) {
                const randomValue = Math.random() * totalRate;
                let currentRate = 0;
                for (let j = 0; j < candidates.length; j++) {
                    currentRate += candidates[j].Rate;
                    if (randomValue >= currentRate) {
                        continue;
                    }

                    this.lantu_array = cardUtil.randomLantu();
                    const cardId = parseInt(candidates[j].CardID);
                    if (cardId === 0 && this.is_lantu == 0 && this.lantu_array.length > 0) {
                        this.is_lantu = true;
                        const lantuCardId = this.lantu_array[0];
                        if (lantuCardId === 0) {
                            i--;
                            break;
                        }
                        candidates.splice(j, 1);
                        this.cardId_array.push(lantuCardId);
                    } else {
                        if (cardId === 0) {
                            i--;
                            break;
                        }
                        this.cardId_array.push(cardId);
                    }
                    break;
                }
            }
        } else {
            this.cardId_array = [cardNameOrId.村民, cardNameOrId.浆果丛, cardNameOrId.岩石, cardNameOrId.木头, cardNameOrId.金币];
            if (_duidie_view.gameIndex === 3) {
                this.cardId_array = [cardNameOrId.漂流者, cardNameOrId.干粮, cardNameOrId.干粮, cardNameOrId.干粮];
            }
            if (_duidie_view.gameIndex === 4) {
                this.cardId_array = [cardNameOrId.求生者, cardNameOrId.蘑菇, cardNameOrId.蘑菇, cardNameOrId.废纸, cardNameOrId.烂木];
            }
        }

        this.cardNum.string = this.cardId_array.length + "";
        if (
            cardUtil.getTypeCard(card_type.renlei) < 2 &&
            !_duidie_view.cunminOpen &&
            _duidie_view.cardItemNum >= 5 &&
            this.cardItem_class.cardItemId < 8 &&
            _duidie_view.gameIndex !== 2
        ) {
            this.cardId_array[0] = cardNameOrId.村民;
        }
        this.enableCardChildren();
    }

    on_cardItembtn(...args: any[]) {
        if (this.isbtn == 0) {
            return;
        }

        _audioMager.playAudioEff("putongyi_0" + NumberUtil.randomNum(1, 3));
        if (this.isbtn != 1 || this.node.position.sub(this.startPos).mag() >= 30) {
            return;
        }

        this.shauxin = true;
        this.node_off();
        if (this.cardItem_class.cardItemId === 8) {
            _EventTargetMager.emit("updateRenWuList", 101);
            _EventTargetMager.emit("updateRenWuList", 201);
            _EventTargetMager.emit("updateRenWuList", 301);
            _EventTargetMager.emit("updateRenWuList", 401);
            if (_duidie_view.gameIndex === 4) {
                _duidie_view.shuaxinziyuan();
            }
        }
        this.cardItemOpen();
    }

    cardItemOpen(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = false;
        }

        this.is_touch = false;
        this.is_touch = true;
        this.isbtn = false;
        cardUtil.zhengping();

        const effectNode = this.node.getChildByName("effect");
        effectNode.active = true;
        this.scheduleOnce(() => {
            effectNode.active = false;
        }, 0.1);

        const addCardOffsets = this.getAddCardOffsets();
        if (this.cardItem_class.Type == card_type.lantu) {
            _EventTargetMager.emit("updateRenWuList", 136);
        }

        _duidie_view.add_card(this.cardId_array[this.card_num], this.node.position, addCardOffsets[this.card_num], 1, (node: any) => {
            this.cardNodes.push(node);
        });

        this.card_num += 1;
        this.cardNum.string = this.cardId_array.length - this.card_num + "";

        if (this.card_num >= this.cardId_array.length) {
            this.node.children[0].getComponent(cc.Button).interactable = false;
            _duidie_view.cardItemNum += 1;
            this.scheduleOnce(() => {
                if (this.cardItem_class.cardItemId === 8) {
                    this.onClose(1);
                    return;
                }
                this.node.zIndex = cc.macro.MAX_ZINDEX;
                this.node.children[0].active = true;
                this.node.children[0].getComponent(cc.Button).interactable = true;
                this.shauxin = false;
                _EventTargetMager.on("clear_cardItem", this.clear_cardItem, this);
            }, 0.5);

            for (let i = 1; i < this.node.children.length; i++) {
                this.node.children[i].active = false;
            }
        } else {
            this.scheduleOnce(() => {
                this.cardItemOpen();
            }, 0.4);
        }

        if (this.cardItem_class.cardItemId === 8 && this.card_num === 1) {
            _duidie_view.startGame = true;
            _EventTargetMager.emit("gamePauseFun", false);
        }
    }

    on_shuaxin(...args: any[]) {
        if (this.shauxin == 1) {
            return;
        }

        this.shauxin = true;
        _duidie_view.mask.active = true;

        this.scheduleOnce(() => {
            this.shauxin = false;
        }, 2);

        this.scheduleOnce(() => {
            _duidie_view.mask.active = false;
        }, 3);

        _audioMager.playAudioEff(KEY.audioName.btn);
        platfrom_fun.getInstance().showAdVideo(() => {
            platfrom_fun.getInstance().add_reportAnalytics("event_CardBaoRefreshVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");

            for (let i = 0; i < this.cardNodes.length; i++) {
                if (this.cardNodes[i] && this.cardNodes[i].active) {
                    this.scheduleOnce(() => {
                        this.cardNodes[i].getComponent(card).huishou(this.node.position);
                    }, 0.01 * i);
                }
            }

            this.scheduleOnce(() => {
                _duidie_view.add_cardItem(this.cardItem_class.cardItemId, this.node.position);
                _duidie_view.mask.active = false;
                this.onClose(1);
            }, 0.35);
        }, () => {
            _duidie_view.mask.active = false;
        });
    }

    start(...args: any[]) {
    }

    private copyCardItemConfig(config: any) {
        for (const key in config) {
            if (Object.prototype.hasOwnProperty.call(config, key)) {
                this.cardItem_class[key] = config[key];
            }
        }
    }

    private enableCardChildren() {
        this.node.children[0].active = false;
        for (let i = 2; i < this.node.children.length; i++) {
            if (this.node.children[i].name !== "effect") {
                this.node.children[i].active = true;
            }
        }
    }

    private getAddCardOffsets() {
        switch (this.cardItem_class.Number) {
            case 1:
                return [NumberUtil.randomNum(1, 9)];
            case 2:
                return [4, 6];
            case 3:
                return [1, 8, 6];
            case 4:
                return [2, 4, 6, 8];
            default:
                return [1, 6, 7, 8, 3];
        }
    }
}
