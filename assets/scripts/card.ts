// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { card_class, card_attr_class, hechengList_class } from "./classManger";
import { _gameStateData, _userData, UserDataManger } from "./gameDataManager";
import { _duidie_view } from "./duidie_view";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _EventTargetMager } from "./EventTargetMager";
import { NumberUtil } from "./NumberUtil";
import { commonTool } from "./commonFunction";
import LQCollide from "./lq_collide";
import cardUtil from "./cardUtil";
import shop from "./shop";
import { card_type, cardNameOrId, hecheng_type } from "./enum_type";
import game_ui, { _game_ui } from "./game_ui";
import cardJinDu from "./cardJinDu";
import selectcard_bolang from "./selectcard_bolang";

const { ccclass, property } = cc._decorator;

/**
 * 单张游戏卡牌的核心逻辑（拖动、合成、战斗、动画、对象池回收等）。
 * 文件较大，是其它子类（cardItem、card_50004 等）的基类。
 */
@ccclass
export default class card extends LQCollide {
    card_icon: any = null;

    shadow: any = null;

    card_bg: any = null;

    box: any = null;
    priceIcon: any = null;
    hpIcon: any = null;
    baoshiduIcon: any = null;
    piaoArray: any = [cardNameOrId.中型岛屿, cardNameOrId.大型岛屿, cardNameOrId.海盗基地];
    is_desory: any = false;
    cards: any = [];
    cloneCards: any = [];
    collisionCard: any = [];
    startPos: any = null;
    shop_node: any = null;
    schdeule: any = null;
    battleTarget: any = [];
    is_active: any = true;
    is_siwang: any = false;
    card_class: any = new card_class();
    card_index: any = 0;
    collision_nodes: any = [];
    paichiSwitch: any = false;
    updateY: any = false;
    is_move: any = false;
    is_touch: any = false;
    id: any = 0;
    crad_duidies: any = [];
    is_duidie: any = true;
    intervalY: any = 30;
    crad_fly_id: any = 0;
    speed: any = 250;
    paiqi: any = false;
    is_zuhe: any = true;
    is_shopMove: any = false;
    hechengList_class: any = null;
    DemandSatiety: any = 0;
    is_battle: any = false;
    is_atk: any = false;
    batterId: any = 0;
    cardId: any = 0;
    copycardId: any = 0;
    touch_id: any = -99;
    cardJinDu: any = null;
    cardJinDuGuang: any = null;
    carJinduTime: any = -1;
    carJinduTimeGuang: any = -1;
    card_attr_class: any = null;
    piaoLiuMoveSpeed: any = 0;
    piaoLiuAction: any = null;
    kaichuan: any = false;
    dayNum: any = 0;
    guangSize: any = 0;
    guangTime: any = 0;
    guangArray: any = [cardNameOrId.萤火虫灯, cardNameOrId.灯泡, cardNameOrId.燃油灯, cardNameOrId.火把, cardNameOrId.篝火, cardNameOrId.火坑];
    guangSpeed: any = 0;
    isLueDuo: any = false;
    dumoguTime: any = 0;
    maxLife: any = 0;
    selectcard_bolang: any = null;

    touch_start() {
    }

    touch_end() {
    }

    startHeCheng() {
    }

    cardHeChengResult(success?: boolean) {
    }

    startBattle() {
        this.is_battle = true;
        this.is_duidie = false;
        this.node.getChildByName("zhandouIcon").active = true;
    }

    stopBattle() {
        this.stopAttack();
        this.is_battle = false;
        this.is_duidie = true;

        if (this.battleTarget.length > 0) {
            _EventTargetMager.emit("updateBatter", this.batterId, this, true);
            this.battleTarget = [];
        }

        if (this.node && this.node.active) {
            this.node.getChildByName("zhandouIcon").active = false;
        }
    }

    onOpen(e?: any, ...args: any[]) {
        const openData = e || {};

        this.node.active = true;
        this.is_desory = false;

        if (openData.id) {
            this.id = openData.id;
        }
        if (openData.position) {
            this.node.position = openData.position;
        }
        if (openData.isLueDuo && openData.isLueDuo == 1) {
            this.isLueDuo = openData.isLueDuo;
        }
        if (openData.cradId) {
            this.card_class.cradId = openData.cradId;
            this.cardId = openData.cradId;
        }

        this.node_on();
        this.copycardId = this.card_class.cradId;
        this.initData();

        if (this.card_class.cradId == cardNameOrId.海盗船) {
            this.node.width = 216;
            this.node.height = 264;
            this.card_icon.width = 216;
            this.card_icon.height = 264;
            this.card_icon.getChildByName("priceIcon").setScale(2.2, 2.2, 1);
        }

        this.init_lq_collide();
        this.update_size(this.node.width, this.node.height);
        this.box.height = this.node.height;
        this.is_active = true;
        this.is_touch = false;

        if (this.node.name != "cardItem" && this.card_class) {
            const stackGroup = _gameStateData.StackableGroup[this.card_class.cradId];
            if (stackGroup) {
                this.crad_duidies = stackGroup.StackableGroup;
            } else {
                console.log("到底啥啊这是", this.card_class);
            }
        }

        if (openData.crad_fly_id) {
            this.crad_fly_id = openData.crad_fly_id;
            if (this.crad_fly_id == 9) {
                const sameTypeCards = cardUtil.jiance_tonglei(this, 300);
                if (sameTypeCards.length > 0) {
                    const nearestCard = cardUtil.screenNearest(sameTypeCards, this, this.crad_duidies);
                    this.updateCardNodes(nearestCard);
                } else {
                    cardUtil.crad_fly_animation(this);
                }
            } else {
                let sameTypeCards = cardUtil.jiance_tonglei(this, 300);
                if (this.card_class.Type == card_type.renlei && _duidie_view.gameIndex == 2) {
                    sameTypeCards = [];
                }
                const nearestCard = sameTypeCards.length > 0 ? cardUtil.screenNearest(sameTypeCards, this, this.crad_duidies) : null;
                if (nearestCard) {
                    this.crad_fly_id = 10;
                    cardUtil.crad_fly_animation(this, nearestCard);
                } else {
                    cardUtil.crad_fly_animation(this);
                }
            }
        }

        this.node.name = this.card_class.CardName;
        this.node.getChildByName("name").getComponent(cc.Label).string = this.card_class.CardName;

        if (this.card_class.cradId == cardNameOrId.金币 && _duidie_view.gold_num >= 25) {
            _EventTargetMager.emit("updateRenWuList", 137);
        }
        if (this.card_class.cradId == cardNameOrId.金币 && _duidie_view.gold_num >= 4) {
            _EventTargetMager.emit("updateRenWuList", 106);
        }
        if (this.card_class.cradId == cardNameOrId.生肉) {
            _EventTargetMager.emit("updateRenWuList", 317);
        }
        if (this.card_class.cradId == cardNameOrId.鱼骨) {
            _EventTargetMager.emit("updateRenWuList", 319);
        }
        if (this.card_class.cradId == cardNameOrId.浆果) {
            let berryCount = 0;
            for (let index = 0; index < this.node.parent.children.length; index++) {
                const child = this.node.parent.children[index];
                if (!child || !child.active) continue;
                const childCard = child.getComponent(card);
                if (childCard && childCard.card_class && childCard.card_class.cradId == cardNameOrId.浆果) {
                    berryCount += 1;
                }
            }
            if (berryCount >= 3) {
                _EventTargetMager.emit("updateRenWuList", 307);
            }
        }

        if (_duidie_view.haveFood_num >= 4) {
            _EventTargetMager.emit("updateRenWuList", 117);
        }
        if (this.card_class.Type == card_type.guaiwu) {
            _EventTargetMager.emit("updateRenWuList", 134);
        }

        if (openData.card_attr_class) {
            if (openData.callBack) {
                openData.callBack();
            }
            this.card_attr_class = openData.card_attr_class;
            const attrData = openData.card_attr_class;
            for (const key in attrData) {
                if (Object.prototype.hasOwnProperty.call(attrData, key)) {
                    this[key] = attrData[key];
                }
            }

            if (this.is_siwang || this.card_class.cradId == cardNameOrId.尸体) {
                commonTool.updateSprite("card/尸体", this.card_icon, null, _duidie_view.gameIndex);
                commonTool.updateSprite("card/尸体", this.shadow, null, _duidie_view.gameIndex);
            } else {
                commonTool.updateSprite("card/" + this.card_class.CardName, this.card_icon, null, _duidie_view.gameIndex);
                commonTool.updateSprite("card/" + this.card_class.CardName, this.shadow, null, _duidie_view.gameIndex);
            }
            this.showIcon();
        }

        if (this.card_class.Type == card_type.renlei || this.card_class.Type == card_type.guaiwu) {
            _EventTargetMager.emit("updateMoveTarget");
        }

        if (_duidie_view.guangArray.indexOf(this.card_class.cradId) != -1) {
            _EventTargetMager.emit("updateGuangCount");
        }

        if (this.card_class.cradId == cardNameOrId.剑士) _duidie_view.updateChengjiuMap("1");
        if (this.card_class.cradId == cardNameOrId.狗) _duidie_view.updateChengjiuMap("9");
        if (this.card_class.cradId == cardNameOrId.金币) _duidie_view.updateChengjiuMap("10");
        if (this.card_class.cradId == cardNameOrId.煎饼) _duidie_view.updateChengjiuMap("12");
        if (
            this.card_class.cradId == cardNameOrId.鸡 ||
            this.card_class.cradId == cardNameOrId.牛 ||
            this.card_class.cradId == cardNameOrId.兔子
        ) {
            _duidie_view.updateChengjiuMap("13");
        }
        if (this.card_class.cradId == cardNameOrId.房子) _duidie_view.updateChengjiuMap("14");
        if (this.card_class.cradId == cardNameOrId.奶昔) _duidie_view.updateChengjiuMap("17");
        if (this.card_class.cradId == cardNameOrId.鸡) _duidie_view.updateChengjiuMap("18");
        if (this.card_class.cradId == cardNameOrId.牛) _duidie_view.updateChengjiuMap("19");
        if (this.card_class.cradId == cardNameOrId.婴儿) _duidie_view.updateChengjiuMap("20");
        if (this.card_class.cradId == cardNameOrId.尸体) _duidie_view.updateChengjiuMap("24");
        if (this.card_class.cradId == cardNameOrId.数字) _EventTargetMager.emit("updateRenWuList", 205);
        if (this.card_class.cradId == cardNameOrId.火药) _EventTargetMager.emit("updateRenWuList", 211);

        if (
            [cardNameOrId["蓝图-大炮"], cardNameOrId["蓝图-龙骨"], cardNameOrId["蓝图-船帆"], cardNameOrId["蓝图-船锚"], cardNameOrId["蓝图-甲板"]].indexOf(
                this.card_class.cradId
            ) != -1
        ) {
            _EventTargetMager.emit("updateRenWuList", 337);
        }

        if (_duidie_view.gameIndex == 3) {
            if (_duidie_view.piaoLiuArray.indexOf(this.card_class.cradId) != -1) {
                const randomX = _duidie_view.card_parent.width / 2 + NumberUtil.randomNum(70, 200);
                const rangeY = _duidie_view.card_parent.height / 2 - 70;
                const randomPos = cc.v3(randomX, NumberUtil.randomNum(-rangeY, rangeY));

                if (_duidie_view.piaoliuNum == 0) {
                    randomPos.y = 0;
                    randomPos.x = _duidie_view.card_parent.width / 2;
                }

                this.node.position = randomPos;
                if (openData.position && openData.card_attr_class) {
                    this.node.position = openData.position;
                }

                this.piaoLiuMoveSpeed = NumberUtil.randomNum(30, 50);
                this.piaoLiuMove();
                _poolNodeMager.getPoolNode(KEY.poolName.card_bolang, this.node);
                this.card_icon.zIndex = 1;
                _duidie_view.piaoliuNum += 1;
            }

            if (this.piaoArray.indexOf(this.card_class.cradId) != -1) {
                this.scheduleOnce(() => {
                    this.piaoLiuMoveSpeed = NumberUtil.randomNum(30, 50);
                    this.piaoLiuMove();
                    _poolNodeMager.getPoolNode(KEY.poolName.card_bolang, this.node);
                    this.card_icon.zIndex = 1;
                }, 0.5);
            }
        }

        let renWuTaskId = 0;
        if (this.card_class.cradId == cardNameOrId.烤肉) renWuTaskId = 318;
        if (this.card_class.cradId == cardNameOrId.鱼骨) renWuTaskId = 319;
        if (this.card_class.cradId == cardNameOrId.藤条) renWuTaskId = 320;
        if (this.card_class.cradId == cardNameOrId.绳子) renWuTaskId = 321;
        if (this.card_class.cradId == cardNameOrId.鱼竿) renWuTaskId = 322;
        if (this.card_class.cradId == cardNameOrId.渔夫) renWuTaskId = 323;
        if (this.card_class.cradId == cardNameOrId.塑料加工厂) renWuTaskId = 324;
        if (this.card_class.cradId == cardNameOrId.塑料桶) renWuTaskId = 325;
        if (this.card_class.cradId == cardNameOrId.钓鱼台) renWuTaskId = 326;
        if (this.card_class.cradId == cardNameOrId.鱼) renWuTaskId = 327;
        if (this.card_class.cradId == cardNameOrId.烤鱼) renWuTaskId = 328;
        if (this.card_class.cradId == cardNameOrId.纺织机) renWuTaskId = 330;
        if (this.card_class.cradId == cardNameOrId.地图) renWuTaskId = 331;
        if (this.card_class.cradId == cardNameOrId.中型岛屿) renWuTaskId = 332;
        if (this.card_class.cradId == cardNameOrId.大型岛屿) renWuTaskId = 333;
        if (this.card_class.cradId == cardNameOrId.海盗基地) renWuTaskId = 334;
        if (this.card_class.cradId == cardNameOrId.海盗船) renWuTaskId = 338;
        if (this.card_class.cradId == cardNameOrId.烂木) renWuTaskId = 403;
        if (this.card_class.cradId == cardNameOrId.蘑菇) renWuTaskId = 405;
        if (this.card_class.cradId == cardNameOrId.木棍) renWuTaskId = 407;
        if (this.card_class.cradId == cardNameOrId.火把) renWuTaskId = 409;
        if (this.card_class.cradId == cardNameOrId.地图) renWuTaskId = 411;

        if (
            this.card_class.cradId == cardNameOrId.工厂 ||
            this.card_class.cradId == cardNameOrId.停车场 ||
            this.card_class.cradId == cardNameOrId.医院 ||
            this.card_class.cradId == cardNameOrId.警察局 ||
            this.card_class.cradId == cardNameOrId.超市
        ) {
            renWuTaskId = 413;
        }

        if (this.card_class.cradId == cardNameOrId.萤火虫) renWuTaskId = 415;
        if (this.card_class.cradId == cardNameOrId.萤火虫灯) renWuTaskId = 416;
        if (this.card_class.cradId == cardNameOrId.电子废料) renWuTaskId = 418;
        if (this.card_class.cradId == cardNameOrId.废铁) renWuTaskId = 419;
        if (this.card_class.cradId == cardNameOrId.燃油) renWuTaskId = 420;
        if (this.card_class.cradId == cardNameOrId.玻璃) renWuTaskId = 421;
        if (this.card_class.cradId == cardNameOrId.药物) renWuTaskId = 422;
        if (this.card_class.cradId == cardNameOrId.燃油灯) renWuTaskId = 423;
        if (this.card_class.cradId == cardNameOrId.工作台) renWuTaskId = 424;
        if (this.card_class.cradId == cardNameOrId.制药台) renWuTaskId = 425;
        if (this.card_class.cradId == cardNameOrId.熔炉) renWuTaskId = 426;
        if (this.card_class.cradId == cardNameOrId.电子元件) renWuTaskId = 427;
        if (this.card_class.cradId == cardNameOrId.电池) renWuTaskId = 428;
        if (this.card_class.cradId == cardNameOrId.灯泡) renWuTaskId = 429;
        if (this.card_class.cradId == cardNameOrId.疫苗) renWuTaskId = 430;
        if (this.card_class.cradId == cardNameOrId.枪手) renWuTaskId = 435;
        if (this.card_class.cradId == cardNameOrId.无限灯塔) renWuTaskId = 437;

        if (renWuTaskId != 0) {
            _EventTargetMager.emit("updateRenWuList", renWuTaskId);
        }

        if (_duidie_view.guangArray.indexOf(this.card_class.cradId) != -1) {
            this.guangSize = cardUtil.getGuangSize(this.card_class.cradId);
            this.guangTime = cardUtil.getGuangTime(this.card_class.cradId);
            this.guangSpeed = (this.guangSize - 220) / this.guangTime;

            this.scheduleOnce(() => {
                let remainTime = null;
                if (this.carJinduTimeGuang >= 0) {
                    remainTime = this.carJinduTimeGuang;
                    this.carJinduTimeGuang = -1;
                    this.guangSize -= (this.guangTime - remainTime) * this.guangSpeed;
                    console.log("来咯", this.guangSize);
                }

                _duidie_view.mask_graphics(this.guangSize, this.node.position);
                if (this.guangArray.indexOf(this.card_class.cradId) != -1) {
                    _poolNodeMager.getPoolNode(
                        KEY.poolName.cardJinDu,
                        this.node,
                        true,
                        {
                            maxTime: this.guangTime,
                            callBack: () => {
                                if (
                                    this.card_class &&
                                    this.card_class.cradId != cardNameOrId.燃油灯 &&
                                    this.card_class.cradId != cardNameOrId.灯泡
                                ) {
                                    _audioMager.playAudioEff("huoyanximie");
                                    this.onClose(1);
                                }
                            },
                            time: remainTime
                        },
                        (node) => {
                            this.cardJinDuGuang = node.getComponent(cardJinDu as any) as any;
                        }
                    );
                }
            }, 1);
        }

        if (this.card_class.cradId == cardNameOrId.无限灯塔) {
            _poolNodeMager.getPoolNode(KEY.poolName.taskComplete_panel, null, true, {
                callBack: (result) => {
                    if (result == 0) {
                        _duidie_view.game_over = true;
                        _duidie_view.onClose(1);
                    }
                }
            });
        }
    }

    onClose(e?: any, ...args: any[]) {
        if (this.card_class && this.card_class.DemandSatiety > 0) {
            _duidie_view.del_maxFood_num(this.card_class.DemandSatiety);
        }

        if (this.card_class && this.card_class.Type == card_type.renlei) {
            _duidie_view.Rennum -= 1;
            if (_duidie_view.Rennum < 0) {
                _duidie_view.Rennum = 0;
            }
        }

        if (e == 999 || e == "回收" || e == "炸死") {
            this.destory(e);
            return;
        }

        this.stopBattle();

        const isDeadRenlei = this.card_class && this.card_class.Type == card_type.renlei && this.card_class.cradId != cardNameOrId.尸体;
        if (!isDeadRenlei) {
            this.destory(e);
            return;
        }

        this.scheduleOnce(() => {
            this.card_icon.angle = 0;
            this.node.angle = 0;
        }, 0.3);

        _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
            position: this.node.position
        });

        if (this.card_class.isCardLimit == 1) {
            _duidie_view.del_cardCount();
        }

        _duidie_view.updateChengjiuMap("21");
        commonTool.updateSprite("card/尸体", this.card_icon, null, _duidie_view.gameIndex);
        commonTool.updateSprite("card/尸体", this.shadow, null, _duidie_view.gameIndex);
        this.hpIcon.active = false;
        this.is_siwang = true;

        if (_duidie_view.guangArray.indexOf(this.card_class.cradId) != -1) {
            console.log("探照者死了啊:");
            _EventTargetMager.emit("updateGuangCount");
            _duidie_view.mask_graphics(this.guangSize, this.node.position, true);
        }

        this.crad_duidies = _gameStateData.StackableGroup[cardNameOrId.尸体].StackableGroup;
        this.card_class.cradId = cardNameOrId.尸体;

        if (_duidie_view.gameIndex == 3) {
            this.card_class.isSellOut = 1;
            this.card_class.Price = 1;
            this.card_class.Life = 0;
            this.showIcon();
        }

        this.cards.splice(this.card_index, 1);
        const renleiTypeCount = cardUtil.getTypeCard(this.card_class.Type);
        if (renleiTypeCount < 2) {
            _duidie_view.cunminOpen = false;
        }

        for (let index = 0; index < this.cards.length; index++) {
            this.cards[index].updateCard(this.cards.slice(), index);
        }

        this.updateCard([this], 0);
        _duidie_view.updateChengjiuMap("24");

        if (e == "饿死") {
            return;
        }

        if (renleiTypeCount <= 0 && e == "毒死") {
            this.destory(e);
            _poolNodeMager.getPoolNode(KEY.poolName.gameStop_panel, null, true, {
                callBack: () => {
                    _duidie_view.onClose(1);
                }
            });
            return;
        }

        if (e == "毒死") {
            this.destory(e);
            return;
        }

        _poolNodeMager.getPoolNode(KEY.poolName.fuhuo_panel, null, true, {
            callBack: (result) => {
                if (e && e.callBack) {
                    e.callBack(result);
                }
                if (result == 1) {
                    this.renlei_fuhuo();
                    return;
                }
                if (_duidie_view.maxFood_num <= 0 && renleiTypeCount <= 0) {
                    console.log("游戏借宿了哦");
                    _duidie_view.game_over = true;
                    _poolNodeMager.getPoolNode(KEY.poolName.gameStop_panel, null, true, {
                        callBack: () => {
                            _duidie_view.onClose(1);
                        }
                    });
                }
            }
        });
    }

    destory(...args: any[]) {
        if (1 != this.is_desory) {
                    this.is_desory = true;
                    var e = 0;
                    if (this.card_class && this.card_class.cradId && (e = this.card_class.cradId), this.node && _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                        position: this.node.position
                    }), this.cards && this.cards.length > 1) {
                        this.cards.splice(this.card_index, 1);
                        for (var t = 0; t < this.cards.length; t++) this.cards[t].cards = this.cards.slice(),
                        this.cards[t].card_index = t,
                        this.cards[t].updateCard(this.cards.slice(), t)
                    }
                    this.card_class && 1 == this.card_class.isCardLimit && _duidie_view.del_cardCount(),
                    this.card_class && (this.card_class.Type == card_type.shiwu && _duidie_view.del_haveFood_num(this.card_class.Satiety), this.card_class.cradId == cardNameOrId.金币 && _duidie_view.del_gold(1), this.card_class.cradId == cardNameOrId.棚子 && _duidie_view.del_cardMaxCount(4), this.card_class.cradId == cardNameOrId.仓库 && _duidie_view.del_cardMaxCount(14)),
                    -1 != _gameStateData.guaiwuCard.indexOf(parseInt(this.card_class.cradId + "")) && this.node && this.node.getComponent("card_50004") && this.node.getComponent("card_50004").off(),
                    this.is_enable = false,
                    this.is_active = false,
                    this.updateY_open(false),
                    this.paichiActionOpen(false),
                    this.disable_lq_collide(),
                    this.node_off(),
                    this.unscheduleAllCallbacks(),
                    this.node.stopAllActions(),
                    this.node.removeComponent(card),
                    this.node.parent.removeChild(this.node),
                    this.card_class && (this.card_class.cradId == cardNameOrId.恶魔 && 1 == _duidie_view.gameIndex ? ( - 1 == _userData.levelList.indexOf(1) && (_userData.levelList.push(1), UserDataManger.preData()), _duidie_view.updateChengjiuMap("15"), _duidie_view.updateChengjiuMap("16"), _EventTargetMager.emit("updateRenWuList", 152), _poolNodeMager.getPoolNode(KEY.poolName.taskComplete_panel, null, true, {
                        callBack: function(e) {
                            0 == e && (_duidie_view.game_over = true, _duidie_view.onClose(1))
                        }
                    })) : this.card_class.cradId == cardNameOrId.史莱姆 ? _duidie_view.updateChengjiuMap("3") : this.card_class.cradId == cardNameOrId.狼 ? _duidie_view.updateChengjiuMap("4") : this.card_class.cradId == cardNameOrId.熊 ? _duidie_view.updateChengjiuMap("5") : this.card_class.cradId == cardNameOrId.骷髅 ? _duidie_view.updateChengjiuMap("6") : this.card_class.cradId == cardNameOrId.小老鼠 ? _duidie_view.updateChengjiuMap("7") : this.card_class.cradId == cardNameOrId.大老鼠 ? _duidie_view.updateChengjiuMap("8") : this.card_class.cradId == cardNameOrId.海盗 ? _EventTargetMager.emit("updateRenWuList", 335) : this.card_class.cradId == cardNameOrId.海盗船长 ? _EventTargetMager.emit("updateRenWuList", 336) : this.card_class.cradId == cardNameOrId.大白鲨 ? _EventTargetMager.emit("updateRenWuList", 316) : this.card_class.cradId == cardNameOrId.丧尸 ? _EventTargetMager.emit("updateRenWuList", 417) : this.card_class.cradId == cardNameOrId.生化巨人 && _EventTargetMager.emit("updateRenWuList", 436)),
                    this.node.destroy(),
                    -1 != _duidie_view.guangArray.indexOf(e) && (_EventTargetMager.emit("updateGuangCount"), _duidie_view.mask_graphics(this.guangSize, this.node.position, true))
                }
    }

    piaoLiuMove(...args: any[]) {
        var e = this;
                this.cards.length > 1 || (this.piaoLiuAction = cc.repeatForever(cc.sequence(cc.moveBy(1, -this.piaoLiuMoveSpeed, 0), cc.callFunc(function() {
                    _gameStateData.is_pause && e.node.stopAction(e.piaoLiuAction),
                    e.node.x <= -(e.node.parent.width / 2 + 200) && e.onClose(1)
                }))), this.node.runAction(this.piaoLiuAction))
    }

    onLoad(...args: any[]) {
        this.bindCardNodes();
        this.cards = [],
                this.cards.push(this)
    }

    private bindCardNodes() {
        if (!this.card_icon) {
            this.card_icon = this.node.getChildByName("card");
            if (!this.card_icon) {
                this.card_icon = this.node.getChildByName("card_icon");
            }
        }
        if (!this.shadow) {
            this.shadow = this.node.getChildByName("shadow");
        }
        if (!this.card_bg) {
            this.card_bg = this.node.getChildByName("card_bg");
        }
        if (!this.box) {
            this.box = this.node.getChildByName("box");
        }
    }

    private getNodePath(node?: cc.Node | null): string {
        if (!node) {
            return "<null>";
        }
        const names: string[] = [];
        let current: cc.Node | null = node;
        while (current) {
            names.push(current.name);
            current = current.parent;
        }
        return names.reverse().join("/");
    }

    update_is_zuhe(e?: any, ...args: any[]) {
        this.is_zuhe = e
    }

    renlei_fuhuo(...args: any[]) {
        this.card_class.cradId == cardNameOrId.尸体 && (this.card_icon.angle = 0, this.node.angle = 0, 0 == this.isLueDuo && (this.dayNum = 0), _duidie_view.updateChengjiuMap("22"), this.is_siwang = false, this.update_is_zuhe(true), _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                    position: this.node.position
                }), commonTool.updateSprite("card/" + this.card_class.CardName, this.card_icon, null, _duidie_view.gameIndex), commonTool.updateSprite("card/" + this.card_class.CardName, this.shadow, null, _duidie_view.gameIndex), this.crad_duidies = _gameStateData.StackableGroup[this.copycardId].StackableGroup, this.card_class.cradId = this.copycardId, this.card_class.Price = 0, this.priceIcon.active = false, this.initData(), -1 != _duidie_view.guangArray.indexOf(this.card_class.cradId) && (_EventTargetMager.emit("updateGuangCount"), _duidie_view.mask_graphics(this.guangSize, this.node.position, true)))
    }

    initData(...args: any[]) {
        this.bindCardNodes();
        if (!this.card_icon || !this.box || !this.shadow || !this.card_bg) {
            const missing: string[] = [];
            if (!this.card_icon) missing.push("card");
            if (!this.shadow) missing.push("shadow");
            if (!this.card_bg) missing.push("card_bg");
            if (!this.box) missing.push("box");
            const childNames = this.node && this.node.children ? this.node.children.map((child) => child.name) : [];
            console.warn(
                "[card.ts] 自动查找节点失败",
                {
                    cardId: this.card_class ? this.card_class.cradId : undefined,
                    nodeName: this.node ? this.node.name : "<null>",
                    nodePath: this.getNodePath(this.node),
                    missing,
                    childNames,
                }
            );
            return;
        }
                this.hpIcon = this.card_icon.getChildByName("hpIcon"),
                this.baoshiduIcon = this.card_icon.getChildByName("baoshiduIcon"),
                this.priceIcon = this.card_icon.getChildByName("priceIcon"),
                this.box.height = this.node.height;
                var e = _gameStateData.CardsList[this.card_class.cradId];
                for (var t in e) if (Object.prototype.hasOwnProperty.call(e, t)) {
                    var a = e[t];
                    this.card_class[t] = a
                }
                e && (this.maxLife = e.Life),
                this.card_class.Type == card_type.renlei && (_duidie_view.Rennum += 1, _duidie_view.Rennum < 0 && (_duidie_view.Rennum = 0), _duidie_view.Rennum > _duidie_view.maxRennum && (_duidie_view.maxRennum = _duidie_view.Rennum)),
                2 == _duidie_view.gameIndex && this.card_class.cradId == cardNameOrId.墓地 && (this.card_class.isSellOut = 0, this.card_class.Price = 0),
                this.card_class && -1 != _gameStateData.guaiwuCard.indexOf(this.card_class.cradId) && 17 != this.card_class.Type && this.touch_off(),
                this.card_class && 1 != this.card_class.IsControlled && this.touch_off(),
                commonTool.updateSprite("card/" + this.card_class.CardName, this.card_icon, null, _duidie_view.gameIndex),
                commonTool.updateSprite("card/" + this.card_class.CardName, this.shadow, null, _duidie_view.gameIndex),
                this.card_class.Type == card_type.renlei && _EventTargetMager.on("renlei_fuhuo", this.renlei_fuhuo, this),
                this.card_class.Satiety > 0 && _duidie_view.add_haveFood_num(this.card_class.Satiety),
                this.card_class.DemandSatiety > 0 && _duidie_view.add_maxFood_num(this.card_class.DemandSatiety),
                1 == this.card_class.isCardLimit && _duidie_view.add_cardCount(),
                this.card_class.cradId == cardNameOrId.金币 && _duidie_view.add_gold(1),
                this.card_class.cradId == cardNameOrId.棚子 && _duidie_view.add_cardMaxCount(4),
                this.card_class.cradId == cardNameOrId.仓库 && _duidie_view.add_cardMaxCount(14),
                this.showIcon(),
                this.card_class.isCardLimit && _EventTargetMager.emit("init_uiData"),
                this.card_class.cradId == cardNameOrId.金币 && (this.card_class.Price = 1),
                this.card_class.Type == card_type.lantu && -1 == _userData.lantu_data.indexOf(this.card_class.cradId) && (console.log("没来这里吗"), _userData.lantu_data.push(this.card_class.cradId), UserDataManger.preData())
    }

    showIcon(...args: any[]) {
        this.card_class.Satiety > 0 && (this.baoshiduIcon.active = true, this.baoshiduIcon.getChildByName("num").getComponent(cc.Label).string = this.card_class.Satiety + ""),
                (this.card_class.Price > 0 || this.card_class.cradId == cardNameOrId.金币箱) && (this.priceIcon.active = true, this.priceIcon.getChildByName("num").getComponent(cc.Label).string = this.card_class.Price + ""),
                this.card_class.Life > 0 && (this.hpIcon.active = true, this.hpIcon.getChildByName("num").getComponent(cc.Label).string = this.card_class.Life + "")
    }

    updateCardIdList(...args: any[]) {
        if (this.card_attr_class && this.card_attr_class.cardsIdList) {
                    var e = [],
                    t = 0;
                    for (var a in this.card_attr_class.cardsIdList) if (Object.prototype.hasOwnProperty.call(this.card_attr_class.cardsIdList, a)) {
                        this.card_attr_class.cardsIdList[a];
                        var o = cardUtil.getCard(this.card_attr_class.cardsIdList[t]);
                        o && (e.push(o), t += 1)
                    }
                    for (var a in t = 0,
                    e.length > 0 && (this.cards = []), this.card_attr_class.cardsIdList) if (Object.prototype.hasOwnProperty.call(this.card_attr_class.cardsIdList, a)) {
                        this.card_attr_class.cardsIdList[a];
                        var i = cardUtil.getCard(this.card_attr_class.cardsIdList[t]);
                        console.log(),
                        i && (i.id == this.id && (this.card_index = t), this.cards.push(e[t]), t += 1)
                    }
                    for (var n = 0; n < this.cards.length; n++) this.cards[n].updateCard(this.cards.slice(), n)
                }
    }

    stoppiaoLiuMove(...args: any[]) {
        this.node.stopAllActions(),
                this.piaoLiuAction = null,
                this.piaoLiuAction && this.node.stopAction(this.piaoLiuAction)
    }

    startpiaoLiuMove(...args: any[]) {
        this.piaoLiuMove()
    }

    node_on(...args: any[]) {
        this.touch_on(),
                _EventTargetMager.on("updateCardIdList", this.updateCardIdList, this),
                _EventTargetMager.on("update_is_zuhe", this.update_is_zuhe, this),
                _EventTargetMager.on("closeAll", this.onClose, this),
                _EventTargetMager.on("updateHeChengState", this.updateHeChengState, this),
                _EventTargetMager.on("updateBatter", this.updateBatter, this),
                _EventTargetMager.on("stoppiaoLiuMove", this.stoppiaoLiuMove, this),
                _EventTargetMager.on("startpiaoLiuMove", this.startpiaoLiuMove, this)
    }

    node_off(...args: any[]) {
        this.touch_off();
        _EventTargetMager.off("updateCardIdList", this.updateCardIdList, this);
        if (this.card_class.Type == card_type.renlei) {
            _EventTargetMager.off("renlei_fuhuo", this.renlei_fuhuo, this);
        }
        _EventTargetMager.off("update_is_zuhe", this.update_is_zuhe, this);
        _EventTargetMager.off("closeAll", this.onClose, this);
        _EventTargetMager.off("updateHeChengState", this.updateHeChengState, this);
        _EventTargetMager.off("updateBatter", this.updateBatter, this);
        _EventTargetMager.off("stoppiaoLiuMove", this.stoppiaoLiuMove, this);
        _EventTargetMager.off("startpiaoLiuMove", this.startpiaoLiuMove, this);
    }

    touch_on(...args: any[]) {
        this.node.on(cc.Node.EventType.TOUCH_START, this.TOUCH_START, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.TOUCH_MOVE, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.TOUCH_END, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.TOUCH_END, this);
    }

    touch_off(...args: any[]) {
        this.node.off(cc.Node.EventType.TOUCH_START, this.TOUCH_START, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.TOUCH_MOVE, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.TOUCH_END, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.TOUCH_END, this);
    }

    updateBatter(e?: any, t?: any, a?: any, ...args: any[]) {
        if (e == this.batterId && t.id != this.id && t.card_class.Type != this.card_class.Type) if (1 == a) {
                    for (let o = 0; o < this.battleTarget.length; o++) if (this.battleTarget[o].id == t.id) {
                        this.battleTarget.splice(o, 1);
                        break
                    }
                    this.battleTarget.length <= 0 && this.stopBattle()
                } else this.battleTarget.push(t)
    }

    TOUCH_START(e?: any, ...args: any[]) {
        const t = this;
        const a = e.getID();
                if ( - 99 == this.touch_id && (this.touch_id = a), a == this.touch_id && !(this.dumoguTime > 0)) {
                    if (this.card_icon.angle = 0, this.node.angle = 0, this.stopBattle(), _EventTargetMager.emit("clear_cardItem", this.id), this.startPos = this.node.position, this.collisionCard = [], this.is_touch = true, cardUtil.cardEffect(this), this.card_index > 0) {
                        let o = [];
                        let i = this.cards.slice();
                        i = i.splice(0, this.card_index),
                        o = this.cards.slice(this.card_index);
                        for (let n = 0; n < i.length; n++) this.cards[n].updateCard(i, n);
                        for (let r = 0; r < o.length; r++) o[r].updateCard(o, r)
                    }
                    for (let r = 0; r < this.cards.length; r++) this.cards[r] && this.cards[r].node && (this.cards[r].node.setScale(this.cards[r].node.scale.x + .05, this.cards[r].node.scale.y + .05, 1), this.cards[r].node.getChildByName("shadow").y -= 5, this.cards[r].node.zIndex = cc.macro.MAX_ZINDEX, this.cards[r].is_enable = false);
                    3 == _duidie_view.gameIndex && (_audioMager.playAudioEff("huadonshuihua", true), _duidie_view.ScrollView.enabled = false, _poolNodeMager.getPoolNode(KEY.poolName.selectcard_bolang, this.cards[this.cards.length - 1].node, true, null,
                    function(e) {
                        t.selectcard_bolang = e,
                        e.y = -45,
                        e.x = -11;
                        for (let childIndex = 0; childIndex < e.children.length; childIndex++) e.children[childIndex].setScale(.5, .5, 1);
                        if (t.card_class.cradId == cardNameOrId.海盗船) {
                            e.y = -90;
                            e.x = -50;
                            for (let childIndex = 0; childIndex < e.children.length; childIndex++) e.children[childIndex].setScale(.8, .8, 1);
                        }
                    })),
                    4 == _duidie_view.gameIndex && (_duidie_view.ScrollView.enabled = false),
                    this.cards[0].is_enable = true,
                    cardUtil.addXuXian(this.cards, this.crad_duidies, this),
                    this.touch_start(),
                    "cardItem" != this.node.name && _game_ui.select_ui(this, true)
                }
    }

    TOUCH_MOVE(e?: any, ...args: any[]) {
        if (e.getID() !== this.touch_id || this.dumoguTime > 0 || this.is_shopMove) {
            return;
        }

        this.node.stopAction(this.schdeule);
        const previousLocation = e.getPreviousLocation();
        const currentPosition = this.node.parent.convertToNodeSpaceAR(e.getLocation());
        const previousPosition = this.node.parent.convertToNodeSpaceAR(
            cc.v2(e.getPreviousLocation().x, e.getPreviousLocation().y - this.card_index * this.intervalY),
        );

        this.node.setPosition(cardUtil.updatePos(currentPosition, this.node.parent, this.node, this.cards, previousLocation));

        if (this.selectcard_bolang) {
            this.selectcard_bolang.scaleX = previousPosition.x < currentPosition.x ? -1 : 1;
        }

        for (let i = 1; i < this.cards.length; i++) {
            this.cards[i].paiqi = true;
        }

        if (_duidie_view.guangArray.indexOf(this.card_class.cradId) !== -1) {
            _duidie_view.mask_graphics(this.guangSize, this.node.position, true);
        }

        this.schdeule = this.node.runAction(
            cc.sequence(
                cc.delayTime(0.015 * (this.cards.length - 1)),
                cc.callFunc(() => {
                    for (let i = 1; i < this.cards.length; i++) {
                        this.cards[i].paiqi = true;
                    }
                }),
            ),
        );
    }

    TOUCH_END(e?: any, ...args: any[]) {
        e.getID();
        this.touch_id = -99;
        if (this.dumoguTime > 0) {
            return;
        }

        if (_duidie_view.gameIndex === 3) {
            _duidie_view.ScrollView.enabled = true;
            _audioMager.stopLoopAudioEff("huadonshuihua");
            _audioMager.stopAllAudioEff("huadonshuihua");
            if (this.selectcard_bolang) {
                this.selectcard_bolang.getComponent(selectcard_bolang).onClose(1);
            }
        }

        if (_duidie_view.gameIndex === 4) {
            _duidie_view.ScrollView.enabled = true;
        }

        _EventTargetMager.emit("clear_card_xuxian");
        this.is_touch = false;
        this.is_atk = false;
        cardUtil.cardEffect(this);
        _game_ui.select_ui(this, false);

        if (this.card_class.Type === card_type.renlei) {
            _EventTargetMager.emit("updateMoveTarget");
        }

        for (let i = 0; i < this.cards.length; i++) {
            const stackCard = this.cards[i];
            if (!stackCard || !stackCard.node) {
                continue;
            }
            stackCard.node.scale -= 0.05;
            stackCard.node.getChildByName("shadow").y += 5;
            stackCard.node.zIndex = 0;
            stackCard.paiqi = true;
        }

        for (let i = 0; i < this.cards.length; i++) {
            this.cards[i].updateCard(this.cards.slice(), i);
        }

        if (this.shop_node) {
            _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                position: this.shop_node.position,
            });
            const shopData = this.shop_node.getComponent(shop).data_string;
            if (shopData === "-1") {
                cardUtil.maichu(this);
            } else {
                if (this.card_class.cradId === cardNameOrId.金币箱) {
                    _EventTargetMager.emit("updateRenWuList", 140);
                }
                cardUtil.goumai(this, shopData);
            }
            this.shop_node.setScale(1, 1, 1);
            this.shop_node = null;
            this.updateY_open();
            return;
        }

        this.updateY_open();
        if (this.collisionCard.length > 0) {
            let canBattle = false;
            for (let i = 0; i < this.collisionCard.length; i++) {
                const target = this.collisionCard[i];
                if (!target || !target.card_class) {
                    continue;
                }
                const isHumanVsMonster =
                    target.card_class.Type === card_type.guaiwu &&
                    this.card_class.Type === card_type.renlei &&
                    this.card_class.cradId !== cardNameOrId.婴儿;
                const isCorpseVsMonster = this.card_class.cradId === cardNameOrId.尸体 && target.card_class.Type === card_type.guaiwu;
                if (isHumanVsMonster || isCorpseVsMonster) {
                    this.battleTarget.push(target);
                    canBattle = true;
                }
            }

            if (canBattle) {
                const nearestBattle = cardUtil.screenNearestBatter(this.battleTarget, this);
                const selfType = this.card_class.Type;
                if (nearestBattle) {
                    if (nearestBattle.is_battle) {
                        this.batterId = nearestBattle.batterId;
                    } else {
                        _duidie_view.battleId += 1;
                        this.batterId = _duidie_view.battleId;
                        nearestBattle.batterId = this.batterId;
                    }

                    nearestBattle.startBattle();
                    for (let i = 0; i < this.cards.length; i++) {
                        if (selfType === this.cards[i].card_class.Type) {
                            this.cards[i].batterId = this.batterId;
                        }
                    }
                    for (let i = 0; i < this.cards.length; i++) {
                        this.cards[i].startBattle();
                    }
                    this.scheduleOnce(() => {
                        this.Attack();
                    }, 1);
                    this.startBattle();
                    this.startAttack();
                    _EventTargetMager.emit("updateBatter", this.batterId, this, false);
                }
                return;
            }

            const nearestCard = cardUtil.screenNearest(this.collisionCard, this, this.crad_duidies);
            if (nearestCard) {
                if (this.cards.length >= 3) {
                    _audioMager.playAudioEff(`zhongyi_0${NumberUtil.randomNum(1, 4)}`);
                } else {
                    _audioMager.playAudioEff(`qingyi_0${NumberUtil.randomNum(1, 2)}`);
                }
                this.updateCardNodes(nearestCard);
            } else {
                this.paichiActionOpen(true, this.collisionCard);
            }
        } else {
            for (let i = 0; i < this.cards.length; i++) {
                this.cards[i].updateCard(this.cards.slice(), i);
            }
        }

        this.touch_end();
        this.tankai();
    }

    tankai(...args: any[]) {
        if ( - 1 != this.guangArray.indexOf(this.card_class.cradId)) for (let e = 0; e < this.node.parent.childrenCount; e++) {
                    let t = this.node.parent.children[e],
                    o = t.getComponent(card);
                    if ((o.card_class.cradId == cardNameOrId.丧尸 || o.card_class.cradId == cardNameOrId.狂暴丧尸 || o.card_class.cradId == cardNameOrId.蜘蛛 || o.card_class.cradId == cardNameOrId.老鼠) && this.node.position.sub(t.position).len() < this.guangSize) {
                        let i = t.getPosition().sub(this.node.getPosition()).normalize(),
                        n = this.guangSize + 10,
                        r = i.div(1 / n),
                        c = t.getPosition().add(r);
                        r = cardUtil.updatePos(c, t.parent, t, o.cards),
                        t.runAction(cc.moveTo(.3, r))
                    }
                }
    }

    huishou(e?: any, ...args: any[]) {
        const t = this;
                this.is_active = false,
                this.is_move = false,
                this.updateY_open(false),
                this.paichiActionOpen(false),
                this.is_enable = false,
                cc.tween(this.node).to(.25, {
                    position: e
                },
                {
                    easing: "backIn"
                }).call(function() {
                    t.onClose("回收")
                }).start()
    }

    goldMoveAction(e?: any, t?: any, a?: any, ...args: any[]) {
        let o;
        const i = this;
                this.node.zIndex = cc.macro.MAX_ZINDEX,
                _audioMager.playAudioEff("浆果丛_02"),
                this.is_active = false,
                this.node_off(),
                this.is_enable = false,
                this.updateY_open(false),
                this.paichiActionOpen(false),
                o = this.node.position.sub(e).mag() / 1300,
                cc.tween(this.node).to(o, {
                    position: e
                },
                {
                    easing: "backIn"
                }).call(function() {
                    _audioMager.playAudioEff("金币"),
                    a && a(t),
                    i.onClose(1)
                }).start()
    }

    diankuang(...args: any[]) {
        const e = this;
                if (this.cards && this.cards.length > 1) {
                    this.cards.splice(this.card_index, 1),
                    console.log("我是多少", this.cards);
                    for (let t = 0; t < this.cards.length; t++) this.cards[t].updateCard(this.cards.slice(), t);
                    this.updateCard([this], 0)
                }
                this.node.runAction(cc.repeat(cc.sequence(cc.callFunc(function() {
                    !_gameStateData.is_pause && cardUtil.jump(e,
                    function() {})
                }), cc.delayTime(1)), 15))
    }

    foodMoveAction(e?: any, t?: any, o?: any, i?: any, ...args: any[]) {
        const n = this;
                this.is_active = false;
                const r = this.node.zIndex,
                c = this.node.position,
                p = t - this.card_class.Satiety;
                _audioMager.playAudioEff("浆果丛_01"),
                this.node_off();
                let h = .15; (h = this.node.position.sub(e).mag() / 1200) > 2 && (h = 2),
                cc.tween(this.node).to(h, {
                    position: e
                },
                {
                    easing: "expoOut"
                }).call(function() {
                    _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                        position: e
                    }),
                    _audioMager.playAudioEff("chi"),
                    n.card_class.cradId == cardNameOrId.毒蘑菇 && i && i.getComponent(card) && (i.getComponent(card).dumoguTime = 15),
                    p < 0 ? (_duidie_view.del_haveFood_num(t), n.updateDataAttr("Satiety", -1 * t), n.scheduleOnce(function() {
                        n.node.zIndex = r;
                        for (let e = 0; e < n.cards.length; e++) e < n.card_index || (n.cards[e].node.zIndex = r)
                    },
                    .15), cc.tween(n.node).to(h, {
                        position: c
                    },
                    {
                        easing: "expoOut"
                    }).call(function() {
                        n.is_active = true,
                        n.node_on(),
                        o && o(p)
                    }).start()) : (n.onClose(1), o && o(p))
                }).start()
    }

    updateDataAttr(e?: any, t?: any, ...args: any[]) {
        this.card_class[e] += t;
        this.priceIcon.children[0].getComponent(cc.Label).string = `${this.card_class.Price}`;
        this.hpIcon.children[0].getComponent(cc.Label).string = `${this.card_class.Life}`;
        this.baoshiduIcon.children[0].getComponent(cc.Label).string = `${this.card_class.Satiety}`;
        this.showIcon();
    }

    updateY_open(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = true;
        }
        this.updateY = e;
        if (e && this.collisionCard.length > 0) {
            this.paichiActionOpen(true, this.collisionCard);
        }
    }

    kapai_shousuo(e?: any, ...args: any[]) {
        undefined === e && (e = null);
                let t = this.node.getPosition();
                e && (t = e);
                for (let a = 0; a < this.cards.length; a++) cc.tween(this.cards[a].node).to(.15, {
                    x: t.x,
                    y: t.y - a * this.intervalY
                },
                {
                    easing: "backIn"
                }).start()
    }

    on_collide(e?: any, ...args: any[]) {
        const target = e;
        if (!this.is_touch && this.is_active && !target.is_touch && target.is_active) {
            this.paichiActionOpen(true);
        }
    }

    on_enter(e?: any, ...args: any[]) {
        var t = this;
                if (e) if ("box" != e.node.name) {
                    if ("shop" != e.node.name) {
                        var a = e,
                        o = this.collisionCard.indexOf(a),
                        i = this.cards.indexOf(a),
                        n = false;
                        for (m = 0; m < a.cards.length; m++) a.cards[m] && a.cards[m].card_class && a.cards[m].card_class.Type == card_type.renlei && (n = true);
                        var r = [cardNameOrId.丧尸, cardNameOrId.蜘蛛, cardNameOrId.老鼠, cardNameOrId.狂暴丧尸];
                        if (4 == _duidie_view.gameIndex && -1 != r.indexOf(this.card_class.cradId) && 0 == cardUtil.judgeGuangPos(a.node.position)) {
                            var d = this.node.getPosition().sub(a.node.getPosition()).normalize().div(1 / 70),
                            l = this.node.getPosition().add(d);
                            return d = cardUtil.updatePos(l, this.node.parent, this.node, this.cards),
                            void this.node.runAction(cc.moveTo(.3, d))
                        }
                        if (n && this.card_class.Type == card_type.guaiwu && -1 != _gameStateData.guaiwuCard.indexOf(this.card_class.cradId) && 0 == this.is_battle && 0 == this.is_touch && 0 == a.is_touch) {
                            for (console.log("来都不来啊11111111"), a.is_battle ? this.batterId = a.batterId: (_duidie_view.battleId += 1, this.batterId = _duidie_view.battleId), m = 0; m < a.cards.length; m++) a.cards[m].card_class.Type == card_type.renlei && (a.cards[m].batterId = this.batterId, this.battleTarget.push(a.cards[m]));
                            for (m = 0; m < a.cards.length; m++) a.cards[m].card_class.Type == card_type.renlei && a.cards[m].startBattle();
                            this.startBattle(),
                            this.battleTarget.length > 0 && (this.scheduleOnce(function() {
                                t.Attack()
                            },
                            1), this.startAttack(), _EventTargetMager.emit("updateBatter", this.batterId, this, false))
                        } - 1 == o && -1 == i && 1 == a.is_active && 1 == a.is_duidie && this.collisionCard.push(a)
                    }
                } else {
                    var u = false;
                    if ("-1" == e.data_string ? cardUtil.maichu_jiance(this.card_index, this.cards) && (u = true) : cardUtil.goumai_jiance(e.data_string, this.card_index, this.cards) && !_duidie_view.jiesuan && (u = true, cardUtil.jianceCardsType(cardNameOrId.金币, this) && this.cards.length >= 4 && "1" == e.data_string && _EventTargetMager.emit("updateRenWuList", 108)), u && "cardItem" != this.node.name && 1 == this.cards[0].is_touch) {
                        this.intervalY = 5,
                        this.is_shopMove = true,
                        this.shop_node && this.shop_node.setScale(1, 1, 1),
                        this.shop_node = e.node.parent,
                        this.shop_node && this.shop_node.setScale(1.1, 1.1, 1);
                        var h = this.shop_node.getPosition(),
                        _ = this.shop_node.parent.convertToWorldSpaceAR(h),
                        f = this.node.parent.convertToNodeSpaceAR(_);
                        this.node.setPosition(f);
                        for (var m = 1; m < this.cards.length; m++) this.cards[m].intervalY = 5,
                        this.cards[m].paiqi = true;
                        this.scheduleOnce(function() {
                            t.is_shopMove = false
                        },
                        .2)
                    }
                }
    }

    on_exit(e?: any, ...args: any[]) {
        if (e && e.node) if ("shop" == e.node.name && this.shop_node && e.node.uuid == this.shop_node.uuid) {
                    if (this.shop_node) {
                        this.intervalY = 30,
                        this.shop_node && this.shop_node.setScale(1, 1, 1),
                        this.shop_node = null;
                        for (var t = 1; t < this.cards.length; t++) this.cards[t].intervalY = 30
                    }
                } else {
                    var a = e,
                    o = this.collisionCard.indexOf(a);
                    for (t = 0; t < this.collisionCard.length; t++) if (this.collisionCard[t].id == a.id) {
                        o = t;
                        break
                    } - 1 != o && this.collisionCard.splice(o, 1),
                    this.collisionCard.length <= 0 && this.paichiActionOpen(false)
                }
    }

    updateCard(e?: any, t?: any, ...args: any[]) {
        var o = this;
                if (0 != this.is_active) {
                    this.card_index = t,
                    this.cards = e;
                    for (var i = 0; i < this.cards.length; i++) this.cards[i]._draw_collide = false;
                    for (i = 0; i < this.cards.length; i++) this.cards[i].is_duidie = true;
                    this.intervalY = 30,
                    this.cards[0].update_size(e[0]._size.width, this.node.height + (e.length - 1) * this.intervalY);
                    var n = -(this.cards.length - 1) * this.intervalY / 2;
                    if (this.cards[0]._offset = new cc.Vec2(this.cards[0]._offset.x, n), this.cards[0].draw_shape(), this.paiqi = true, this.is_enable = true, -1 == _duidie_view.piaoLiuArray.indexOf(this.card_class.cradId) && -1 == this.piaoArray.indexOf(this.card_class.cradId) || (this.piaoLiuAction && this.node.stopAction(this.piaoLiuAction), this.cards.length <= 1 && this.piaoLiuMove()), 0 != this.card_index && (this.is_enable = false), 0 == this.card_index && (this.scheduleOnce(function() {
                        _EventTargetMager.emit("updateHeChengState", o.id),
                        o.hecheng()
                    },
                    .01), this.card_class.cradId == cardNameOrId.火箭 && (1 == _duidie_view.gameIndex || 2 == _duidie_view.gameIndex))) {
                        var r = true;
                        for (i = 1; i < this.cards.length; i++) this.cards[i].card_class.Type != card_type.renlei && (r = false);
                        var h = cardUtil.getTypeCard(card_type.renlei),
                        _ = false;
                        if (1 == _duidie_view.gameIndex) {
                            if (!(_ = h == this.cards.length - 1)) {
                                h = 0;
                                var f = this.node.parent.getBoundingBoxToWorld(),
                                m = this.node.parent.height / 2 - this.node.height / 2,
                                v = -m,
                                N = this.node.parent.width / 2 - this.node.width / 2,
                                w = -N;
                                for (console.log("相交嘛：", m, N), i = 0; i < _duidie_view.card_parent.childrenCount; i++) {
                                    var S = (I = _duidie_view.card_parent.children[i]).getComponent(card).card_class.Type,
                                    b = I.getBoundingBoxToWorld();
                                    S == card_type.renlei && 0 == I.getComponent(card).is_siwang && f.intersects(b) && I.x > w && I.x < N && I.y > v && I.y < m && (h += 1)
                                }
                                console.log("最后人数是多少:", h),
                                _ = h == this.cards.length - 1
                            }
                        } else 2 == _duidie_view.gameIndex && (_ = 10 == this.cards.length);
                        if (_ && r) {
                            for (_EventTargetMager.emit("updateRenWuList", 217), i = 0; i < this.cards.length; i++) this.cards[i].touch_off();
                            console.error("火箭升空咯"),
                            _duidie_view.node.getChildByName("huohjiantip" + _duidie_view.gameIndex).active = false,
                            this.is_enable = false,
                            _poolNodeMager.getPoolNode(KEY.poolName.cardJinDu, this.node, true, {
                                maxTime: 1,
                                callBack: function() {
                                    o.scheduleOnce(function() {
                                        var e = cc.repeat(cc.sequence(cc.moveBy(.02, cc.v2(4, 4)), cc.moveBy(.04, cc.v2( - 8, -8)), cc.moveBy(.02, cc.v2(4, 4)), cc.callFunc(function() {
                                            _duidie_view.node.setPosition(0, 0)
                                        })), 12);
                                        _duidie_view.node.runAction(e)
                                    },
                                    .2);
                                    for (var e = function(e) {
                                        cc.tween(o.cards[e].node).by(1, {
                                            y: 1e3
                                        },
                                        {
                                            easing: "quintIn"
                                        }).call(function() {
                                            if (e == o.cards.length - 1) if (1 == _duidie_view.gameIndex) _poolNodeMager.getPoolNode(KEY.poolName.taskComplete_panel2, null, true, {
                                                callBack: function() { - 1 == _userData.levelList.indexOf(2) && (_userData.levelList.push(2), UserDataManger.preData()),
                                                    _duidie_view.onClose("清空")
                                                }
                                            });
                                            else {
                                                var t = o.cards.slice();
                                                for (var a in t) Object.prototype.hasOwnProperty.call(t, a) && (console.log("执行了几次", t.length), t[a].onClose("回收"))
                                            }
                                        }).start()
                                    },
                                    t = 0; t < o.cards.length; t++) e(t)
                                }
                            }),
                            _poolNodeMager.getPoolNode(KEY.poolName.huojianyanwu, this.node, true, null)
                        }
                    }
                    if (3 == _duidie_view.gameIndex && this.card_class.cradId == cardNameOrId.海盗船) {
                        for (var O in r = true,
                        this.cards) {
                            var I;
                            Object.prototype.hasOwnProperty.call(this.cards, O) && ((I = this.cards[O]).card_class.Type == card_type.renlei ? I.onClose("回收") : I.card_class.cradId != cardNameOrId.海盗船 && (r = false))
                        }
                        this.cards && this.cards.length > 1 && (this.cards = [this]),
                        _ = false,
                        (_ = (h = cardUtil.getTypeCard(card_type.renlei)) == this.cards.length - 1) && r && 0 == _duidie_view.kaichuan && (_duidie_view.kaichuan = true, this.kaichuan = true, this.touch_off(), this.is_enable = false, this.node.zIndex = 1, _duidie_view.node.getChildByName("huohjiantip" + _duidie_view.gameIndex).active = false, _poolNodeMager.getPoolNode(KEY.poolName.selectcard_bolang, this.cards[this.cards.length - 1].node, true, {
                            time: .15
                        },
                        function(e) {
                            e.y = -90,
                            e.x = -50,
                            e.setScale(1, 1, 1);
                            for (var t = 0; t < e.children.length; t++) e.children[t].setScale(1, 1, 1)
                        }), _poolNodeMager.getPoolNode(KEY.poolName.cardJinDu, this.node, true, {
                            maxTime: 1,
                            callBack: function() {
                                _audioMager.playAudioEff("kaichuan");
                                var e = cc.repeat(cc.sequence(cc.moveBy(.02, cc.v2(4, 4)), cc.moveBy(.04, cc.v2( - 8, -8)), cc.moveBy(.02, cc.v2(4, 4)), cc.callFunc(function() {
                                    _duidie_view.node.setPosition(0, 0)
                                })), 7);
                                _duidie_view.node.runAction(e),
                                cc.tween(o.node).to(3, {
                                    x: -(o.node.parent.width / 2 + 200),
                                    y: o.node.y
                                },
                                {
                                    easing: "circIn"
                                }).call(function() {
                                    o.node.opacity = 0,
                                    _poolNodeMager.getPoolNode(KEY.poolName.taskComplete_panel2, null, true, {
                                        callBack: function() { - 1 == _userData.levelList.indexOf(4) && (_userData.levelList.push(4), UserDataManger.preData()),
                                            _duidie_view.onClose("清空")
                                        }
                                    })
                                }).start()
                            }
                        }))
                    } - 1 != _duidie_view.guangArray.indexOf(this.card_class.cradId) && _duidie_view.mask_graphics(this.guangSize, this.node.position, true)
                }
    }

    updateCardNodes(e?: any, ...args: any[]) {
        if (e) {
                    if (!e.card_class) {
                        return;
                    }
                    var t = this.collisionCard.indexOf(e);
                    if (e.card_class.cradId == cardNameOrId.动物围栏 && this.card_class.Type == card_type.guaiwu && _EventTargetMager.emit("updateRenWuList", 136), e.card_class.cradId == cardNameOrId.金币箱 && cardUtil.jianceCardsType(cardNameOrId.金币, this)) {
                        var a = 100;
                        if (_duidie_view.gameIndex >= 3 && (a = 1e3), e.card_class.Price >= a) return;
                        _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                            position: e.node.position
                        });
                        var o = this.cards.slice();
                        _EventTargetMager.emit("updateRenWuList", 139);
                        for (var i = 0; i < o.length; i++) {
                            if (e.card_class.Price >= a) return;
                            e.updateDataAttr("Price", 1),
                            o[i].onClose(1)
                        }
                        return
                    }
                    if ((e.card_class.cradId == cardNameOrId.海盗 || e.card_class.cradId == cardNameOrId.海盗精英) && this.card_class.cradId == cardNameOrId.金币箱) {
                        a = 5,
                        e.card_class.cradId == cardNameOrId.海盗精英 && (a = 10);
                        var n = false;
                        return this.card_class.cradId == cardNameOrId.金币箱 && (this.card_class.Price >= a && (n = true), _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                            position: e.node.position
                        }), this.updateDataAttr("Price", -this.card_class.Price)),
                        void(n && e.onClose(1))
                    }
                    if ((e.card_class.cradId == cardNameOrId.海盗 || e.card_class.cradId == cardNameOrId.海盗精英) && cardUtil.jianceCardsType(cardNameOrId.金币, this)) {
                        if (a = 5, e.card_class.cradId == cardNameOrId.海盗精英 && (a = 10), n = false, this.card_class.cradId == cardNameOrId.金币) {
                            this.cards.length >= a && (n = true),
                            _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                                position: e.node.position
                            });
                            var r = this.cards.slice();
                            for (var l in r) Object.prototype.hasOwnProperty.call(r, l) && r[l].onClose(1)
                        }
                        return void(n && e.onClose(1))
                    }
                    if (e.card_class.cradId == cardNameOrId.旅行马车 && this.card_class.cradId == cardNameOrId.金币箱) {
                        if (n = false, this.card_class.cradId == cardNameOrId.金币箱) {
                            if (this.card_class.Price < 5) return;
                            _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                                position: e.node.position
                            }),
                            this.updateDataAttr("Price", -5),
                            n = true
                        }
                        if (n) {
                            for (var l in o = [], _gameStateData.CardsList) if (Object.prototype.hasOwnProperty.call(_gameStateData.CardsList, l)) {
                                var _ = _gameStateData.CardsList[l];
                                _.Type != card_type.ziyuan && _.Type != card_type.shiwu || o.push(parseInt(l))
                            }
                            var f = NumberUtil.getRandomArrayElements(o, 1);
                            _duidie_view.add_card(parseInt(f), e.node.position, NumberUtil.randomNum(1, 8), 1)
                        }
                        return
                    }
                    if (e.card_class.cradId == cardNameOrId.海盗基地 && this.card_class.cradId == cardNameOrId.金币箱) { (a = this.card_class.Price) > 11 && a < 1e3 && (a = 11);
                        var m = new (window as any).Map();
                        m.set(cardNameOrId.海盗基地 + "", 1),
                        m.set(cardNameOrId.金币 + "", a);
                        var v = cardUtil.hecheng_jiance_utilFun(m);
                        if (v && v.result.length > 0) {
                            var N = parseInt(v.result[0][0]);
                            return _duidie_view.add_card(N, this.node.position, NumberUtil.randomNum(1, 8)),
                            void this.updateDataAttr("Price", -a)
                        }
                    }
                    if (e.card_class.cradId == cardNameOrId.海盗船 && this.card_class.Type == card_type.renlei && _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                        position: this.node.position
                    }), e.card_class.Type == card_type.renlei && this.card_class.cradId == cardNameOrId.疫苗 && 1 == this.cards.length) return _EventTargetMager.emit("updateRenWuList", 431),
                    e.updateDataAttr("Life", 5),
                    void this.onClose(1);
                    if (e.card_class.cradId == cardNameOrId.流浪商人 && this.card_class.cradId == cardNameOrId.金币箱) {
                        if (n = false, this.card_class.cradId == cardNameOrId.金币箱) {
                            if (this.card_class.Price < 10) return;
                            _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                                position: e.node.position
                            }),
                            this.updateDataAttr("Price", -10),
                            n = true
                        }
                        if (n) {
                            var w = _gameStateData.CardSynthesis.get("100073"),
                            S = 0;
                            for (i = 0; i < w.result.length; i++) S += w.result[i][2];
                            var b = Math.random() * S,
                            O = 0;
                            for (f = null, i = 0; i < w.result.length; i++) if (b < (O += w.result[i][2])) {
                                f = w.result[i][0];
                                break
                            }
                            _duidie_view.add_card(parseInt(f), e.node.position, NumberUtil.randomNum(1, 8), 1)
                        }
                        return
                    }
                    if (e.card_class.cradId == cardNameOrId.掠夺者 && this.card_class.cradId == cardNameOrId.金币箱) {
                        if (n = false, this.card_class.cradId == cardNameOrId.金币箱) {
                            if (this.card_class.Price < 20) return;
                            _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                                position: e.node.position
                            }),
                            this.updateDataAttr("Price", -20),
                            n = true
                        }
                        return void(n && (_EventTargetMager.emit("updateRenWuList", 434), w = {
                            cradId: cardNameOrId.求生者,
                            id: this.id,
                            crad_fly_id: null,
                            position: e.node.position,
                            isLueDuo: true
                        },
                        _poolNodeMager.getPoolNode(KEY.poolName.card, this.node.parent, true, w), e.onClose(1)))
                    }
                    if (e.card_class.cradId == cardNameOrId.萤火虫灯 && -1 != [cardNameOrId.萤火虫].indexOf(this.card_class.cradId) && e.cardJinDuGuang) return e.cardJinDuGuang.delTime(e.guangTime),
                    void this.onClose(1);
                    if (e.card_class.cradId == cardNameOrId.燃油灯 && -1 != [cardNameOrId.燃油].indexOf(this.card_class.cradId) && e.cardJinDuGuang) return e.cardJinDuGuang.delTime(e.guangTime),
                    void this.onClose(1);
                    if (e.card_class.cradId == cardNameOrId.灯泡 && -1 != [cardNameOrId.电池].indexOf(this.card_class.cradId) && e.cardJinDuGuang) return e.cardJinDuGuang.delTime(e.guangTime),
                    void this.onClose(1);
                    if ((e.card_class.cradId == cardNameOrId.火把 || e.card_class.cradId == cardNameOrId.篝火 || e.card_class.cradId == cardNameOrId.火坑) && -1 != [cardNameOrId.废纸, cardNameOrId.烂木, cardNameOrId.干草, cardNameOrId.腐烂物, cardNameOrId.木板, cardNameOrId.绳子, cardNameOrId.肥料].indexOf(this.card_class.cradId) && e.cardJinDuGuang) return e.card_class.cradId == cardNameOrId.火把 && this.card_class.cradId == cardNameOrId.烂木 && _EventTargetMager.emit("updateRenWuList", 438),
                    e.cardJinDuGuang.delTime(e.guangTime),
                    void this.onClose(1); - 1 != t && this.collisionCard.splice(t, 1);
                    for (var I = e.cards[0].cards, C = 0; C < this.cards.length; C++) I.push(this.cards[C]);
                    for (i = 0; i < I.length; i++) {
                        var M = I[i];
                        M.is_enable = false,
                        M.updateCard(I.slice(), i)
                    }
                    cardUtil.jianceCardsType(cardNameOrId.金币, this) && this.cards.length >= 4 && _EventTargetMager.emit("updateRenWuList", 107)
                }
    }

    updateHeChengState(e?: any, ...args: any[]) {
        if (undefined === e && (e = null), null != this.hechengList_class) {
                    var t = false,
                    a = this.hechengList_class.targetCard.cards,
                    o = this.hechengList_class.selfCard.cards;
                    if (!a || !o) return _EventTargetMager.emit("clearJindu", this.hechengList_class.hecheng_class),
                    this.hechengList_class = null,
                    void(this.cardJinDu = null);
                    if (e) {
                        for (var i = 0; i < a.length; i++) if (a[i].id == e) {
                            t = true;
                            break
                        }
                        for (i = 0; i < o.length; i++) if (o[i].id == e) {
                            t = true;
                            break
                        }
                    }
                    if (t) {
                        var n = cardUtil.duibiCards(a, o),
                        r = true;
                        for (i = 0; i < a.length; i++) a[i].is_touch && (r = false);
                        for (i = 0; i < o.length; i++) o[i].is_touch && (r = false);
                        if (this.hechengList_class.type == hecheng_type.加工) {
                            var c = true,
                            d = this.hechengList_class.cardList,
                            l = function(e) {
                                var t = a[e].id;
                                d.forEach(function() {
                                    d.has(t) || (c = false)
                                })
                            };
                            for (i = 0; i < a.length; i++) l(i);
                            a.length != d.size && (c = false),
                            n && c ? _EventTargetMager.emit("jindu_restart", this.hechengList_class.hecheng_class) : r ? (this.cloneCards = [], _EventTargetMager.emit("clearJindu", this.hechengList_class.hecheng_class), this.hechengList_class = null, this.cardJinDu = null, this.hecheng()) : (this.cloneCards = this.cards, _EventTargetMager.emit("jindu_suspend", this.hechengList_class.hecheng_class))
                        } else if (n) _EventTargetMager.emit("jindu_restart", this.hechengList_class.hecheng_class);
                        else if (r) _EventTargetMager.emit("clearJindu", this.hechengList_class.hecheng_class),
                        this.hechengList_class = null,
                        this.cardJinDu = null;
                        else {
                            if (4 == _duidie_view.gameIndex && this.hechengList_class.selfCard.dumoguTime > 0) return _EventTargetMager.emit("clearJindu", this.hechengList_class.hecheng_class),
                            this.hechengList_class = null,
                            void(this.cardJinDu = null);
                            _EventTargetMager.emit("jindu_suspend", this.hechengList_class.hecheng_class)
                        }
                    }
                }
    }

    hecheng(e?: any, ...args: any[]) {
        undefined === e && (e = false);
                var t = cardUtil.hecheng_jiance(this);
                if (t.length > 0) for (var a = function(a) {
                    var i = t[a];
                    if (null == i.targetCard.hechengList_class || e) {
                        if ((0 == i.targetCard.is_zuhe || 0 == i.selfCard.is_zuhe) && i.targetCard.card_class.Type != card_type.renlei && i.selfCard.card_class.Type != card_type.renlei) return {
                            value: undefined
                        };
                        if (i.targetCard.startHeCheng(), i.targetCard.hechengList_class = i, i.type == hecheng_type.加工) for (var n = 0; n < o.cards.length; n++) o.cards[n].is_duidie = false;
                        i.targetCard.card_class.cradId == cardNameOrId.树 && _EventTargetMager.emit("updateRenWuList", 112),
                        i.targetCard.card_class.cradId == cardNameOrId.浆果丛 && _EventTargetMager.emit("updateRenWuList", 102),
                        -1 != _duidie_view.piaoLiuArray.indexOf(i.targetCard.card_class.cradId) && _EventTargetMager.emit("updateRenWuList", 302),
                        i.targetCard.card_class.cradId == cardNameOrId.小岛 && _EventTargetMager.emit("updateRenWuList", 304),
                        i.targetCard.card_class.cradId == cardNameOrId.岩石 && _EventTargetMager.emit("updateRenWuList", 109),
                        i.targetCard.card_class.cradId == cardNameOrId.房子 && 3 == o.cards.length && _EventTargetMager.emit("updateRenWuList", 128),
                        "100004" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 111),
                        "109005" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 308),
                        "100001" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 310),
                        "100002" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 312),
                        "109001" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 312),
                        "101002" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 314),
                        "100002" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 402),
                        "100003" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 404),
                        "100009" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 406),
                        "100029" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 408),
                        "100008" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 410),
                        "100015" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 412),
                        "100005" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 414),
                        "100070" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 432),
                        "100071" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 433),
                        i.targetCard.card_class.cradId == cardNameOrId.木头 && i.selfCard.card_class.cradId == cardNameOrId.村民 && _EventTargetMager.emit("updateRenWuList", 114),
                        "300001" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 122),
                        "300002" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 124),
                        "700029" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 130),
                        "900002" == i.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 151);
                        var r = null;
                        o.carJinduTime >= 0 && (r = o.carJinduTime, o.carJinduTime = -1),
                        i.targetCard.card_class.cradId != cardNameOrId.狗 && i.selfCard.card_class.cradId != cardNameOrId.狗 || (i.hecheng_class.times *= .2),
                        4 != _duidie_view.gameIndex || i.targetCard.card_class.cradId != cardNameOrId.狗 && i.selfCard.card_class.cradId != cardNameOrId.狗 || (i.hecheng_class.times *= .7),
                        i.targetCard.card_class.Type == card_type.renlei && 4 == _duidie_view.gameIndex && _duidie_view.dayNum >= 2 && cardUtil.judgeGuangPos(i.targetCard.node.position) && (i.hecheng_class.times *= 3),
                        i.selfCard.card_class.Type == card_type.renlei && 4 == _duidie_view.gameIndex && _duidie_view.dayNum >= 2 && cardUtil.judgeGuangPos(i.selfCard.node.position) && (i.hecheng_class.times *= 3),
                        _poolNodeMager.getPoolNode(KEY.poolName.cardJinDu, i.targetCard.node, true, {
                            hecheng_class: i.hecheng_class,
                            card: i.targetCard,
                            time: r
                        },
                        function(e) {
                            i.targetCard.cardJinDu = e.getComponent(cardJinDu as any) as any
                        })
                    }
                },
                o = this, i = 0; i < t.length; i++) {
                    var n = a(i);
                    if ("object" == typeof n) return n.value
                }
    }

    updateUseTimes(e?: any, ...args: any[]) {
        undefined === e && (e = null);
                var t = false;
                this.card_class.UseTimes > 0 ? (t = true, this.card_class.UseTimes -= 1) : 0 == this.card_class.UseTimes && (t = true),
                console.log("返回的是多少:", t),
                e(this.card_class.UseTimes, t),
                this.card_class.UseTimes <= 0 && this.onClose("回收")
    }

    hecheng_result(e?: any, ...args: any[]) {
        var t = this;
                if (e && this.hechengList_class) {
                    if ("406004" == this.hechengList_class.hecheng_class.id) return void cardUtil.baozha(this.node.position, 200, 80);
                    _poolNodeMager.getPoolNode(KEY.poolName.yanwu, _duidie_view.card_effect, true, {
                        position: this.node.position
                    });
                    var a = this.hechengList_class.hecheng_class.result;
                    this.hechengList_class.targetCard.card_class.cradId,
                    this.hechengList_class.selfCard.card_class.cradId,
                    this.cardJinDu = null;
                    for (var o = true,
                    i = 0; i < _gameStateData.lantuCardList.length; i++) - 1 == _userData.lantu_data.indexOf(_gameStateData.lantuCardList[i]) && (o = false);
                    var n = [cardNameOrId["蓝图-大炮"], cardNameOrId["蓝图-龙骨"], cardNameOrId["蓝图-船帆"], cardNameOrId["蓝图-船锚"], cardNameOrId["蓝图-甲板"], cardNameOrId["蓝图-海盗船"]];
                    if (this.hechengList_class.hecheng_class.type == hecheng_type.加工) for (i = 0; i < this.cards.length; i++) this.cards[i].is_duidie = true;
                    var r = 0,
                    _ = a.length;
                    if (o) for (var f in a) if (Object.prototype.hasOwnProperty.call(a, f) && ((O = a[f][0]) == cardNameOrId.蓝图 || O == cardNameOrId.配方)) {
                        var m = parseInt(f);
                        a.splice(m, 1)
                    }
                    for (console.log("钓鱼台咯:", a), _ = a.length, "107004" == this.hechengList_class.hecheng_class.id && (cardUtil.randomLantu(1, n)[0] || (_ = 4)), i = 0; i < _; i++) r += a[i][2];
                    var N = [],
                    w = Math.random() * r,
                    S = 0;
                    for (i = 0; i < _; i++) if (w < (S += a[i][2])) { (N = a[i].slice())[0] != cardNameOrId.蓝图 && N[0] != cardNameOrId.配方 || (N[0] = cardUtil.randomLantu()[0], N[0] || 4 != _duidie_view.gameIndex || (N[0] = cardNameOrId.地图));
                        break
                    }
                    var b = [];
                    for (var f in _gameStateData.CardsList) {
                        var O;
                        Object.prototype.hasOwnProperty.call(_gameStateData.CardsList, f) && ((O = _gameStateData.CardsList[f]).Type != card_type.ziyuan && O.Type != card_type.shiwu || b.push(parseInt(f)))
                    }
                    if ("900001" == this.hechengList_class.hecheng_class.id || "800001" == this.hechengList_class.hecheng_class.id) {
                        var I = NumberUtil.getRandomArrayElements(b, 1)[0];
                        N[0] = I,
                        N[1] = 1,
                        "900001" == this.hechengList_class.hecheng_class.id && _duidie_view.updateChengjiuMap("23")
                    }
                    if ("800001" == this.hechengList_class.hecheng_class.id && _EventTargetMager.emit("updateRenWuList", 147), "900005" == this.hechengList_class.hecheng_class.id && _duidie_view.updateChengjiuMap("27"), N) {
                        var C = parseInt(N[0]),
                        M = N[1];
                        for (C == cardNameOrId.婴儿 && (M = cardUtil.yingerGailV()), i = 0; i < M; i++) {
                            if (I = parseInt(N[0]), console.log("所以到底是什么:", I), -1 != n.indexOf(I) && 3 == _duidie_view.gameIndex) {
                                if (! (I = cardUtil.randomLantu(1, n)[0])) {
                                    var A = [cardNameOrId.宝箱, cardNameOrId.矿石, cardNameOrId.石头, cardNameOrId.浆果, cardNameOrId.椰子];
                                    I = NumberUtil.getRandomArrayElements(A, 1)[0]
                                }
                                _EventTargetMager.emit("updateRenWuList", 337)
                            }
                            I == cardNameOrId.配方 && (I = cardNameOrId.地图),
                            this.hechengList_class.targetCard.card_class.cradId != cardNameOrId.地下墓穴 && this.hechengList_class.selfCard.card_class.cradId != cardNameOrId.地下墓穴 || 1 == this.hechengList_class.targetCard.getComponent("card_60001").is_openJinBei && (I = cardNameOrId.金杯, this.hechengList_class.targetCard.getComponent("card_60001").is_openJinBei = false),
                            this.hechengList_class.selfCard.card_class.cradId == cardNameOrId.地下墓穴 && 1 == this.hechengList_class.selfCard.getComponent("card_60001").is_openJinBei && (I = cardNameOrId.金杯, this.hechengList_class.selfCard.getComponent("card_60001").is_openJinBei = false),
                            this.hechengList_class.targetCard.card_class.cradId != cardNameOrId.小岛 && this.hechengList_class.selfCard.card_class.cradId != cardNameOrId.小岛 || (_duidie_view.xiaoDaoIndex >= 11 && cardUtil.getTypeCard(card_type.renlei) < 2 && 0 == _duidie_view.cunminOpen && (_duidie_view.cunminOpen = true, I = cardNameOrId.漂流者), _duidie_view.xiaoDaoIndex += 1),
                            this.hechengList_class.targetCard.card_class.cradId != cardNameOrId.垃圾堆 && this.hechengList_class.selfCard.card_class.cradId != cardNameOrId.垃圾堆 || 4 == _duidie_view.gameIndex && cardUtil.getTypeCard(card_type.renlei) < 2 && 0 == _duidie_view.cunminOpen && _duidie_view.dayNum >= 3 && (_duidie_view.cunminOpen = true, I = cardNameOrId.婴儿);
                            var E = _gameStateData.CardsList[I + ""].CardName,
                            j = 0;
                            I == cardNameOrId.熟肉 && _duidie_view.updateChengjiuMap("2"),
                            I == cardNameOrId.浆果 && (j = 103, 3 == _duidie_view.gameIndex && (j = 305)),
                            I == cardNameOrId.木头 && (j = 113),
                            I == cardNameOrId.水果沙拉 && (j = 121),
                            I == cardNameOrId.篝火 && (j = 123, 3 == _duidie_view.gameIndex && (j = 315)),
                            I == cardNameOrId.煎饼 && (j = 125),
                            I == cardNameOrId.房子 && (j = 127),
                            I == cardNameOrId.婴儿 && (j = 129),
                            I == cardNameOrId.村民 && (j = 131),
                            I == cardNameOrId.棚子 && (j = 132),
                            I == cardNameOrId.采石场 && (j = 133),
                            I == cardNameOrId.动物围栏 && (j = 135),
                            I == cardNameOrId.金币箱 && (j = 138),
                            I == cardNameOrId.矛 && (j = 141),
                            I == cardNameOrId.剑 && (j = 142),
                            I == cardNameOrId.民兵 && (j = 143),
                            I == cardNameOrId.剑士 && (j = 144),
                            I == cardNameOrId.煎饼 && (j = 145),
                            I == cardNameOrId.狗 && (j = 146),
                            I == cardNameOrId.地下墓穴 && (j = 148),
                            I == cardNameOrId.金杯 && (j = 149),
                            I == cardNameOrId.寺庙 && (j = 150),
                            I == cardNameOrId.石斧 && (j = 202),
                            I == cardNameOrId.工匠 && (j = 203),
                            I == cardNameOrId.科学家 && (j = 204),
                            I == cardNameOrId.几何学 && (j = 206),
                            I == cardNameOrId.物理学 && (j = 207),
                            I == cardNameOrId.化学 && (j = 208),
                            I == cardNameOrId.万有引力 && (j = 209),
                            I == cardNameOrId.钛合金 && (j = 210),
                            I == cardNameOrId.研究所 && (j = 212),
                            I == cardNameOrId.炸弹 && (j = 213),
                            I == cardNameOrId.燃烧剂 && (j = 214),
                            I == cardNameOrId.钻井平台 && (j = 215),
                            I == cardNameOrId.火箭 && (j = 216, _duidie_view.node.getChildByName("huohjiantip" + _duidie_view.gameIndex).active = true),
                            I == cardNameOrId.湿木头 && (j = 303),
                            I == cardNameOrId.椰子 && (j = 306),
                            I == cardNameOrId.晾晒架 && (j = 309),
                            I == cardNameOrId.干木头 && (j = 311),
                            I == cardNameOrId.木棍 && (j = 313),
                            I == cardNameOrId.烤肉 && (j = 318),
                            I == cardNameOrId.鱼骨 && (j = 319),
                            I == cardNameOrId.藤条 && (j = 320),
                            I == cardNameOrId.绳子 && (j = 321),
                            I == cardNameOrId.鱼竿 && (j = 322),
                            I == cardNameOrId.渔夫 && (j = 323),
                            I == cardNameOrId.塑料加工厂 && (j = 324),
                            I == cardNameOrId.塑料桶 && (j = 325),
                            I == cardNameOrId.钓鱼台 && (j = 326),
                            I == cardNameOrId.鱼 && (j = 327),
                            I == cardNameOrId.烤鱼 && (j = 328),
                            I == cardNameOrId.纺织机 && (j = 330),
                            I == cardNameOrId.地图 && (j = 331),
                            I == cardNameOrId.中型岛屿 && (j = 332),
                            I == cardNameOrId.大型岛屿 && (j = 333),
                            I == cardNameOrId.海盗基地 && (j = 334),
                            I == cardNameOrId.海盗船 && (j = 338, _duidie_view.node.getChildByName("huohjiantip" + _duidie_view.gameIndex).active = true),
                            I == cardNameOrId.棚子 && _poolNodeMager.getPoolNode(KEY.poolName.hurt, this.node, true, {
                                pos: this.node.position,
                                str: "卡牌上限+4"
                            }),
                            I == cardNameOrId.仓库 && (_poolNodeMager.getPoolNode(KEY.poolName.hurt, this.node, true, {
                                pos: this.node.position,
                                str: "卡牌上限+14"
                            }), 3 == _duidie_view.gameIndex && (j = 329)),
                            I == parseInt(_game_ui.lantuPeifangID + "") && _EventTargetMager.emit("updateRenWuList", 120),
                            (cardNameOrId["蓝图 - " + E] && cardNameOrId["蓝图 - " + E] > 0 || cardNameOrId["蓝图-" + E]) && ( - 1 == _userData.lantu_data.indexOf(cardNameOrId["蓝图 - " + E]) && (_userData.lantu_data.push(cardNameOrId["蓝图 - " + E]), UserDataManger.preData()), -1 == _userData.lantu_data.indexOf(cardNameOrId["蓝图-" + E]) && 3 == _duidie_view.gameIndex && (_userData.lantu_data.push(cardNameOrId["蓝图-" + E]), UserDataManger.preData())),
                            0 != j && _EventTargetMager.emit("updateRenWuList", j);
                            var x = NumberUtil.randomNum(1, 8);
                            N[0] != cardNameOrId.剑士 && N[0] != cardNameOrId.民兵 || (x = null),
                            _audioMager.playAudioEff("diaoluo_0" + NumberUtil.randomNum(1, 5)),
                            _duidie_view.add_card(I, this.node.position, x, 1)
                        }
                    } else console.log("没拿到结果");
                    var P = this.hechengList_class.hecheng_class.del,
                    D = this.hechengList_class.cardList,
                    F = true,
                    T = function(e) {
                        for (var a = P[e], o = parseInt(a[0]), i = a[1], n = 0; n < i; n++) D.forEach(function(e, a) {
                            var i = true,
                            n = t.hechengList_class.targetCard.card_class.cradId,
                            r = t.hechengList_class.selfCard.card_class.cradId;
                            n == cardNameOrId.集市 && r == cardNameOrId.集市 && (i = e.id == t.hechengList_class.selfCard.id),
                            e.card_class.cradId == o && i && e.updateUseTimes(function(e, t) {
                                F = t,
                                e <= 0 && t && D.delete(a)
                            })
                        })
                    };
                    for (i = 0; i < P.length; i++) T(i);
                    this.hechengList_class.type == hecheng_type.加工 ? (this.hechengList_class = null, this.cloneCards = []) : (this.hechengList_class.targetCard.card_class.UseTimes > 0 || F) && this.hecheng(true),
                    this.cardHeChengResult(true)
                } else this.hechengList_class = null,
                this.cloneCards = [],
                this.cardHeChengResult(false)
    }

    paichiActionOpen(e?: any, t?: any, ...args: any[]) {
        if (t === undefined) {
            t = null;
        }
        this.paichiSwitch = e;
        if (!t) {
            return;
        }
        for (var i = 0; i < t.length; i++) {
            t[i].paichiActionOpen(true);
        }
    }

    paichiAction(e?: any, ...args: any[]) {
        if (this.is_touch || !this.is_active) {
            this.paichiActionOpen(false);
            return;
        }

        const collisionCards = this.collisionCard;
        for (var i = 0; i < collisionCards.length; i++) {
            if (!(collisionCards[i] && collisionCards[i].node && collisionCards[i].node.active !== 0)) {
                this.collisionCard.splice(i, 1);
            }
        }

        if (this.collisionCard.length <= 0) {
            this.paichiActionOpen(false);
            return;
        }

        for (var i = 0; i < collisionCards.length; i++) {
            const target = collisionCards[i];
            if (!(target && target.node) || target.is_touch) {
                continue;
            }
            target.paichiActionOpen(true);
            if (this.updateY) {
                continue;
            }

            const headNode = this.cards[0].node;
            if (!(headNode && headNode.active)) {
                continue;
            }

            const direction = headNode.getPosition().sub(target.node.getPosition()).normalize();
            const moveDistance = this.speed * e;
            const moveOffset = direction.div(1 / moveDistance);
            const nextPos = headNode.getPosition().add(moveOffset);

            if (_duidie_view.guangArray.indexOf(this.cards[0].card_class.cradId) !== -1) {
                _duidie_view.mask_graphics(this.guangSize, this.node.position, true);
            }

            const isForbiddenMonster =
                _duidie_view.gameIndex === 4 &&
                (this.cards[0].card_class.cradId === cardNameOrId.丧尸 ||
                    this.cards[0].card_class.cradId === cardNameOrId.狂暴丧尸 ||
                    this.cards[0].card_class.cradId === cardNameOrId.蜘蛛 ||
                    this.cards[0].card_class.cradId === cardNameOrId.老鼠);
            const canMoveToNext = !isForbiddenMonster || cardUtil.judgeGuangPos(cc.v3(nextPos.x, nextPos.y), this.cards[0]) !== 0;
            const targetPosition = canMoveToNext ? nextPos : headNode.getPosition();
            headNode.setPosition(cardUtil.updatePos(targetPosition, this.node.parent, headNode, this.cards));

            for (var j = 1; j < this.cards.length; j++) {
                if (this.cards[j]) {
                    this.cards[j].paiqi = true;
                }
            }
        }
    }

    updateYFun(e?: any, ...args: any[]) {
        const isPiaoLiuCard = _duidie_view.piaoLiuArray.indexOf(this.card_class.cradId) !== -1;
        const isPiaoArrayCard = this.piaoArray.indexOf(this.card_class.cradId) !== -1;
        const isSailingPirateShip = this.card_class.cradId === cardNameOrId.海盗船 && this.kaichuan;
        if (isPiaoLiuCard || isPiaoArrayCard || isSailingPirateShip || !this.cards[0] || !this.cards[0].node) {
            return;
        }

        const cardCount = this.cards.length;
        const topLimit = this.node.parent.height / 2 - this.node.height / 2;
        const bottomLimit = -(this.node.parent.height / 2 - this.node.height / 2 - (cardCount - 1) * this.intervalY);
        const rightLimit = this.node.parent.width / 2 - this.node.width / 2;
        const leftLimit = -rightLimit;

        var direction = null;
        if (this.cards[0].node.y > topLimit) {
            direction = cc.v2(this.node.x, topLimit).sub(this.node.getPosition()).normalize();
        } else if (this.cards[0].node.y < bottomLimit) {
            direction = cc.v2(this.node.x, bottomLimit).sub(this.node.getPosition()).normalize();
        } else if (this.cards[0].node.x < leftLimit) {
            direction = cc.v2(leftLimit, this.node.y).sub(this.node.getPosition()).normalize();
        } else if (this.cards[0].node.x > rightLimit) {
            direction = cc.v2(rightLimit, this.node.y).sub(this.node.getPosition()).normalize();
        } else {
            this.updateY = false;
            this.paichiActionOpen(true, this.collisionCard);
            return;
        }

        const moveSpeed = 3000 * e;
        const moveOffset = direction.div(1 / moveSpeed);
        const nextPosition = this.node.getPosition().add(moveOffset);
        this.cards[0].node.setPosition(nextPosition);

        if (_duidie_view.guangArray.indexOf(this.cards[0].card_class.cradId) !== -1) {
            _duidie_view.mask_graphics(this.guangSize, this.node.position, true);
        }

        if (this.cards.length > 1) {
            for (var i = 1; i < this.cards.length; i++) {
                if (this.cards[i]) {
                    this.cards[i].node.x = this.cards[0].node.x;
                    this.cards[i].node.y = this.cards[0].node.y - i * this.intervalY;
                }
            }
        }
    }

    startAttack(...args: any[]) {
        this.is_atk = true;
        if (this.is_active) {
            this.schedule(this.Attack, this.card_class.AttackCd + 0.4);
        }
    }

    Attack(...args: any[]) {
        const target = this.battleTarget[0];
        if (!(target && target.node && target.node.active && target.is_siwang == 0)) {
            this.stopBattle();
            return;
        }
        if (_duidie_view.gamePause || _gameStateData.is_pause || _duidie_view.jiesuan) {
            return;
        }

        const attackConfig = _gameStateData.CardsList[`${this.card_class.cradId}`].Attack;
        var hurt = NumberUtil.randomNum(attackConfig[0], attackConfig[1]);
        var hitRate = 100 * this.card_class.HitRate;
        if (this.card_class.Type == card_type.renlei && cardUtil.judgeGuangPos(this.node.position)) {
            hitRate -= Math.floor(hitRate / 2);
        }
        if (hitRate <= 0) {
            hitRate = 0;
        }

        const hitRoll = NumberUtil.randomNum(1, 100);
        hurt = hitRoll < hitRate ? hurt : 0;
        const targetPos = target.node.position;
        const selfPos = this.node.position;

        this.is_enable = false;
        this.card_icon.angle = 0;
        this.node.angle = 0;
        this.node.stopAllActions();

        this.node.runAction(
            cc.sequence(
                cc.moveTo(0.1, targetPos.x, targetPos.y),
                cc.callFunc(() => {
                    _audioMager.playAudioEff("gongji");
                    _duidie_view.node.setPosition(0, 0);
                    _duidie_view.node.stopAllActions();
                    const shakeAction = cc.repeat(
                        cc.sequence(
                            cc.moveBy(0.02, cc.v2(4, 4)),
                            cc.moveBy(0.04, cc.v2(-8, -8)),
                            cc.moveBy(0.02, cc.v2(4, 4)),
                            cc.callFunc(() => {
                                _duidie_view.node.setPosition(0, 0);
                            }),
                        ),
                        2,
                    );
                    _duidie_view.node.runAction(shakeAction);
                }),
                cc.callFunc(() => {
                    if (!(target.node && target.node.active && target.is_siwang == 0)) {
                        return;
                    }
                    target.hit(hurt, this, (lifeValue) => {
                        if (lifeValue <= 0) {
                            console.log("轮到我打你了吗", this.card_class.Type);
                            if (this.card_class.Type == card_type.guaiwu) {
                                _EventTargetMager.emit("updateMoveTarget");
                            }
                            this.battleTarget.splice(0, 1);
                            if (
                                this.card_class.Type == card_type.renlei &&
                                target.card_class.Type == card_type.guaiwu &&
                                this.card_class.Life == 1
                            ) {
                                _duidie_view.updateChengjiuMap("30");
                            }
                        }

                        if (this.battleTarget.length <= 0) {
                            this.stopBattle();
                            return;
                        }

                        if (target.is_atk == 0) {
                            this.scheduleOnce(() => {
                                target.startAttack();
                            }, 0.3);
                        }
                    });
                }),
                cc.moveTo(0.1, selfPos.x, selfPos.y),
                cc.callFunc(() => {
                    this.is_enable = true;
                    this.paichiActionOpen(true);
                }),
            ),
        );
    }

    stopAttack(...args: any[]) {
        if (!this.is_atk) {
            return;
        }
        this.is_atk = false;
        this.is_enable = true;
        this.unschedule(this.Attack);
    }

    hit(e?: any, t?: any, a?: any, ...args: any[]) {
        if (e > 0) {
            if (this.card_class.Type == card_type.renlei || this.card_class.Type == card_type.guaiwu) {
                this.updateDataAttr("Life", -e);
            } else if (this.card_class.Type == card_type.shiwu) {
                this.updateDataAttr("Satiety", -1);
            }
        }

        this.node.angle = 0;
        this.node.stopAllActions();

        const effectNode = this.node.getChildByName("effect");
        effectNode.active = true;
        this.scheduleOnce(() => {
            effectNode.active = false;
        }, 0.1);

        const shake = cc.repeat(
            cc.sequence(cc.rotateTo(0.03, -8), cc.rotateTo(0.03, 0), cc.rotateTo(0.03, 8), cc.rotateTo(0.03, 0)),
            2,
        );
        this.node.runAction(shake);

        _poolNodeMager.getPoolNode(KEY.poolName.hurt, this.node, true, {
            pos: this.node.position,
            hurt: e,
        });

        if (this.card_class.cradId == cardNameOrId.尸体) {
            return;
        }

        if (this.card_class.Life <= 0) {
            if (this.card_class.cradId == cardNameOrId.史莱姆) {
                for (var i = 0; i < 3; i++) {
                    _duidie_view.add_card(cardNameOrId.小史莱姆, this.node.position, NumberUtil.randomNum(1, 8));
                }
            }
            cardUtil.guaiwuBao(this);
            if (this.card_class.Type == card_type.renlei) {
                _duidie_view.updateChengjiuMap("25");
            }

            const isZombieInfection =
                t.card_class.cradId == cardNameOrId.病毒 ||
                (t.card_class.cradId == cardNameOrId.丧尸 && _duidie_view.gameIndex != 4) ||
                t.card_class.cradId == cardNameOrId.生化病毒;
            if (isZombieInfection && this.card_class.Type == card_type.renlei) {
                _duidie_view.add_card(cardNameOrId.丧尸, t.node.position, null);
                this.onClose("毒死");
                return;
            }
            this.onClose(1);
        }

        if (a) {
            a(this.card_class.Life);
        }
    }

    baozha(...args: any[]) {
        this.onClose("炸死")
    }

    update(e?: any, ...args: any[]) {
        if (this.paichiSwitch && this.is_active) {
            this.paichiAction(e);
        }

        if (this.updateY && this.is_active && _duidie_view.gameIndex != 3) {
            this.updateYFun(e);
        }

        if (this.is_active && this.is_touch == 0 && _duidie_view.gameIndex == 3) {
            this.updateYFun(e);
        }

        if (this.paiqi && this.is_active && this.cards[0].node) {
            this.node.x = this.cards[0].node.x;
            this.node.y = this.cards[0].node.y - this.card_index * this.intervalY;
            const xMatched = Math.floor(this.cards[0].node.x) == Math.floor(this.node.x);
            const yMatched = Math.floor(this.cards[0].node.y - this.card_index * this.intervalY) == Math.floor(this.node.y);
            if (xMatched && yMatched) {
                this.paiqi = false;
            }
        }
    }

}
