import "./cocos24-compat";
import * as cc from "cc";
import { KEY } from "./KEY";
import card from "./card";
import { _audioMager } from "./audioMager";
import { _EventTargetMager } from "./EventTargetMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _gameStateData, _userData } from "./gameDataManager";
import { NumberUtil } from "./NumberUtil";
import { _duidie_view } from "./duidie_view";
import { hechengList_class, hecheng_class, card_attr_class, renwu_class } from "./classManger";
import { card_type, cardNameOrId, hecheng_type } from "./enum_type";
import { commonTool } from "./commonFunction";

const o = ((globalThis as any) && (globalThis as any).__decorate) ||
function(e: any[], t: any, a?: any, desc?: any) {
    let decorator: any;
    const argsLength = arguments.length;
    let descriptor = argsLength < 3 ? t : (desc === null ? (desc = Object.getOwnPropertyDescriptor(t, a)) : desc);
    if (typeof Reflect === "object" && typeof (Reflect as any).decorate === "function") {
        descriptor = (Reflect as any).decorate(e, t, a, descriptor);
    } else {
        for (let index = e.length - 1; index >= 0; index--) {
            decorator = e[index];
            if (decorator) {
                descriptor = (argsLength < 3 ? decorator(descriptor) : argsLength > 3 ? decorator(t, a, descriptor) : decorator(t, a)) || descriptor;
            }
        }
    }
    if (argsLength > 3 && descriptor) {
        Object.defineProperty(t, a, descriptor);
    }
    return descriptor;
};

const f = cc._decorator;
const g = f.ccclass;
const m = (f.property,
(function() {
    function e() {}
    let t;
    return t = e,
    e.addXuXian = function(mergeCards, whiteListCardIds, currentCard) {
        const cacheCards = [];

        for (let index = 0; index < _duidie_view.card_parent.children.length; index++) {
            const childNode = _duidie_view.card_parent.children[index];
            if (!childNode || !childNode.active) {
                continue;
            }

            const cards = childNode.getComponent(card).cards;
            const topCard = cards[cards.length - 1];
            if (!topCard || !topCard.node || !topCard.node.active) {
                continue;
            }

            const inMergeCards = mergeCards.indexOf(topCard) !== -1;
            const inCacheCards = cacheCards.indexOf(topCard) !== -1;
            if (inMergeCards || inCacheCards || !topCard.card_class.cradId || !topCard.is_duidie) {
                continue;
            }

            cacheCards.push(topCard);
            const topCardId = parseInt(topCard.card_class.cradId + "");
            if (whiteListCardIds.indexOf(topCardId) !== -1) {
                _poolNodeMager.getPoolNode(KEY.poolName.card_xuxian, topCard.node, true, {
                    position: topCard.node.position
                });
                continue;
            }

            const currentCardId = currentCard.card_class.cradId;
            const isCurrentAnimal = currentCardId == cardNameOrId.鸡 || currentCardId == cardNameOrId.牛 || currentCardId == cardNameOrId.兔子;
            const isTopAnimal = topCardId == cardNameOrId.鸡 || topCardId == cardNameOrId.牛 || topCardId == cardNameOrId.兔子;
            const isAnimalFence = topCard.cards[0].card_class.cradId == cardNameOrId.动物围栏;
            const canStack = topCard.cards.length < 6;

            if (isCurrentAnimal && isTopAnimal && isAnimalFence && canStack) {
                _poolNodeMager.getPoolNode(KEY.poolName.card_xuxian, topCard.node, true, {
                    position: topCard.node.position
                });
            }
        }
    },
    e.jump = function(e) {
        const randomAudio = NumberUtil.randomNum(1, 5);
        _audioMager.playAudioEff("diaoluo_0" + randomAudio);
        let moveY = [100, 50, 7, -7, 5, -5];
        let moveX = [90, 10, 7, 7, 5, 3];
        const randomMoveType = NumberUtil.randomNum(1, 8);

        e.card_bg;
        e.is_touch = true;
        e.node.zIndex = 1;

        switch (randomMoveType) {
            case 1:
                moveX = [ - 90, -10, -7, -7, -5, -3];
            break;
            case 2:
                moveX = [0, 0, 0, 0, 0, 0];
            break;
            case 3:
                break;
            case 4:
                moveY = [100, -50, 7, -7, 5, -5];
                moveX = [ - 90, -10, -7, -7, -5, -3];
            break;
            case 5:
                moveY = [100, 100, 7, -7, 5, -5];
            break;
            case 6:
                moveY = [ - 100, -10, -7, -7, -5, -3];
                moveX = [ - 90, -10, -7, -7, -5, -3];
            break;
            case 7:
                moveY = [ - 100, -10, -7, -7, -5, -3];
                moveX = [0, 0, 0, 0, 0, 0];
            break;
            case 8:
                moveY = [ - 100, -10, -7, -7, -5, -3];
        }

        const xLimit = _duidie_view.card_parent.width / 2 - e.node.width / 2 - 10;
        const yLimit = _duidie_view.card_parent.height / 2 - e.node.height / 2 - 10;
        for (let index = 0; index < moveX.length; index++) {
            const offsetX = moveX[index];
            if (e.node.x + offsetX > xLimit) {
                moveX[index] = xLimit - e.node.x;
            }
            if (e.node.x + offsetX < -xLimit) {
                moveX[index] = -(xLimit - Math.abs(e.node.x));
            }
        }

        for (let index = 0; index < moveY.length; index++) {
            const offsetY = moveY[index];
            if (e.node.y + offsetY > yLimit) {
                moveY[index] = yLimit - e.node.y;
            }
            if (e.node.y + offsetY < -yLimit) {
                moveY[index] = -(yLimit - Math.abs(e.node.y));
            }
        }

        cc.tween(e.node).by(.2, {
            scale: .3,
            y: moveY[0],
            x: moveX[0]
        }).by(.2, {
            scale: -.3,
            y: moveY[1],
            x: moveX[1]
        }).by(.15, {
            scale: .1,
            y: moveY[2],
            x: moveX[2]
        }).by(.15, {
            scale: -.1,
            y: moveY[3],
            x: moveX[3]
        }).by(.1, {
            scale: .05,
            y: moveY[4],
            x: moveX[4]
        }).by(.1, {
            scale: -.05,
            y: moveY[5],
            x: moveX[5]
        }).start();
        cc.tween(e.card_icon).to(.3, {
            scaleY: 1
        }).to(.15, {
            angle: 5
        }).to(.15, {
            angle: -5
        }).to(.1, {
            angle: 3
        }).to(.1, {
            angle: -2
        }).to(.05, {
            angle: 0
        }).call(function() {
            e.node.zIndex = 0;
            e.is_touch = false;
            e.is_enable = true;
            e.updateY_open();
        }).start();
    },
    e.move = function(e) {
        if (!e.moveTarget || !e.moveTarget.node) {
            return;
        }

        const moveVector = e.moveTarget.node.position.sub(e.node.position).normalize().div(1 / e.moveDis);
        let targetPos = e.node.position.add(moveVector);
        const isZombieLike = e.card_class.cradId == cardNameOrId.丧尸 || e.card_class.cradId == cardNameOrId.狂暴丧尸 || e.card_class.cradId == cardNameOrId.蜘蛛 || e.card_class.cradId == cardNameOrId.老鼠;
        const blockedByLight = t.judgeGuangPos(targetPos, e) == 0;

        if (blockedByLight && _duidie_view.gameIndex == 4 && isZombieLike) {
            targetPos = e.node.position;
        }

        e.node.runAction(cc.sequence(
            cc.spawn(
                cc.sequence(cc.scaleTo(.05, 1.1), cc.scaleTo(.05, 1)),
                cc.moveTo(.1, targetPos.x, targetPos.y).easing(cc.easeCircleActionOut())
            ),
            cc.callFunc(function() {})
        ));
    },
    e.screenNearest = function(e, t, a) {
        let nearestCard = null;
        let nearestDistance = 99999;
        for (let index = 0; index < e.length; index++) {
            const cardNode = e[index];
            if (!cardNode || !cardNode.node) {
                continue;
            }

            const node = cardNode.node;
            const distance = node.position.sub(node.position).mag();
            const topIndex = cardNode.cards.length - 1;
            const topCard = cardNode.cards[topIndex];
            const topCardId = parseInt(topCard.card_class.cradId + "");
            const inWhiteList = a.indexOf(topCardId) !== -1;

            if (!inWhiteList || !topCard.is_duidie) {
                const currentCardId = t.card_class.cradId;
                const currentIsAnimal = currentCardId == cardNameOrId.鸡 || currentCardId == cardNameOrId.牛 || currentCardId == cardNameOrId.兔子;
                const topIsAnimal = topCardId == cardNameOrId.鸡 || topCardId == cardNameOrId.牛 || topCardId == cardNameOrId.兔子;
                const hasAnimalFence = topCard.cards[0].card_class.cradId == cardNameOrId.动物围栏;
                const canContinueStack = topCard.cards.length < 6;
                if (!currentIsAnimal || !topIsAnimal || !hasAnimalFence || !canContinueStack) {
                    continue;
                }
            }

            const canMerge = cardNode.cards.length + t.cards.length <= 16;
            if (distance < nearestDistance && canMerge) {
                nearestDistance = distance;
                nearestCard = cardNode;
            }
        }
        return nearestCard
    },
    e.screenNearestBatter = function(e) {
        let nearestCard = null;
        let nearestDistance = 99999;
        for (let index = 0; index < e.length; index++) {
            const cardNode = e[index];
            if (!cardNode || !cardNode.node) {
                continue;
            }

            const node = cardNode.node;
            const distance = node.position.sub(node.position).mag();
            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestCard = cardNode;
            }
        }
        return nearestCard
    },
    e.updatePos = function(e, t, a, o, i) {
        if (undefined === o) {
            o = [];
        }
        if (undefined === i) {
            i = null;
        }
        if (_duidie_view.piaoLiuArray.indexOf(a.getComponent(card).card_class.cradId) != -1) {
            return e;
        }

        let cardCount = o.length;
        const limitX = t.width / 2 - a.width / 2;
        let limitYMax = t.height / 2 - a.height / 2;
        let limitYMin = -(t.height / 2 - a.height / 2 - (cardCount - 1) * o[0].intervalY);

        if (o.length <= 0) {
            cardCount = 1;
            limitYMin = -(t.height / 2 - a.height / 2);
        }
        if (a.getComponent(card).is_touch && _duidie_view.gameIndex != 3) {
            limitYMax += 120;
        }

        if (e.x < -limitX) {
            e.x = -limitX;
        }
        if (e.x > limitX) {
            e.x = limitX;
        }
        if (e.y < limitYMin) {
            e.y = limitYMin;
        }
        if (e.y > limitYMax) {
            e.y = limitYMax;
        }

        return e;
    },
    e.crad_fly_animation = function(e, t) {
        undefined === t && (t = null),
        e.card_icon.scaleY = 0;
        let a = e.card_bg;
        a.active = true;
        let o = [100, 50, 7, -7, 5, -5],
i = [90, 10, 7, 7, 5, 3];
        switch (e.crad_fly_id) {
            case 1:
                i = [ - 90, -10, -7, -7, -5, -3];
            break;
            case 2:
                i = [0, 0, 0, 0, 0, 0];
            break;
            case 3:
                break;
            case 4:
                o = [100, -50, 7, -7, 5, -5],
            i = [ - 90, -10, -7, -7, -5, -3];
            break;
            case 5:
                o = [100, 100, 7, -7, 5, -5];
            break;
            case 6:
                o = [ - 100, -10, -7, -7, -5, -3],
            i = [ - 90, -10, -7, -7, -5, -3];
            break;
            case 7:
                o = [ - 100, -10, -7, -7, -5, -3],
            i = [0, 0, 0, 0, 0, 0];
            break;
            case 8:
                o = [ - 100, -10, -7, -7, -5, -3];
            break;
            case 9:
                return a.active = false,
            e.card_icon.scaleY = 1,
            void(0 == e.card_index && e.updateY_open());
            case 10:
                e.is_enable = false;
            let n = t.cards[t.cards.length - 1].node.position;
            n.y -= e.intervalY;
            let c = e.node.position.sub(n).mag() / 1200;
            return e.updateCardNodes(t),
            cc.tween(e.node).parallel(cc.tween(e.node).to(c, {
                position: n
            },
            {
                easing: "CircOut"
            } as any).start(), cc.tween(e.node).to(c / 2, {
                scale: 1.4
            }).to(c / 2, {
                scale: 1
            })).start(),
            void cc.tween(a).to(.15, {
                scaleY: 0
            }).call(function() {
                cc.tween(e.card_icon).to(.15, {
                    scaleY: 1
                }).call(function() {
                    e.cards[0].updateY_open(true),
                    e.paiqi = true,
                    3 == _duidie_view.gameIndex && _audioMager.playAudioEff("luoshui")
                }).start(),
                cc.tween(e.shadow).to(.15, {
                    scaleY: -1
                }).start()
            }).start();
        }
        e.is_enable = false,
        cc.tween(e.node).by(.1, {
            scale: .3,
            y: o[0],
            x: i[0]
        }).by(.1, {
            scale: -.3,
            y: o[1],
            x: i[1]
        }).by(.05, {
            scale: .1,
            y: o[2],
            x: i[2]
        }).by(.05, {
            scale: -.1,
            y: o[3],
            x: i[3]
        }).by(.02, {
            scale: .05,
            y: o[4],
            x: i[4]
        }).by(.02, {
            scale: -.05,
            y: o[5],
            x: i[5]
        }).start(),
        cc.tween(a).to(.1, {
            scaleY: 0
        }).call(function() {
            cc.tween(e.card_icon).to(.1, {
                scaleY: 1
            }).to(.07, {
                angle: 5
            }).to(.07, {
                angle: -5
            }).to(.05, {
                angle: 3
            }).to(.05, {
                angle: -2
            }).to(.02, {
                angle: 0
            }).call(function() {
                e.is_enable = true,
                e.updateY_open(),
                3 == _duidie_view.gameIndex && _audioMager.playAudioEff("luoshui")
            }).start()
        }).start()
    },
    e.jiance_tonglei = function(e, t) {
        if (undefined === t) {
            t = 150;
        }
        const result = [];
        for (let index = 0; index < e.node.parent.children.length; index++) {
            const child = e.node.parent.children[index];
            if (!child.active) {
                continue;
            }
            const childCard = child.getComponent(card);
            if (!childCard) {
                continue;
            }
            const topIndex = childCard.cards.length - 1;
            const topCard = childCard.cards[topIndex];
            if (!topCard.node || !topCard.is_active || !topCard.card_class) {
                continue;
            }
            const currentTop = topCard;
            const distance = e.node.getPosition().sub(topCard.node.getPosition()).mag();
            let hasDuplicate = false;
            for (let cardIndex = 0; cardIndex < e.cards.length; cardIndex++) {
                if (currentTop.id == e.cards[cardIndex].id) {
                    hasDuplicate = true;
                    break;
                }
            }
            if (!hasDuplicate) {
                for (let existIndex = 0; existIndex < result.length; existIndex++) {
                    const existCard = result[existIndex];
                    for (let stackIndex = 0; stackIndex < existCard.cards.length; stackIndex++) {
                        const existStackCard = existCard.cards[stackIndex];
                        if (currentTop.id == existStackCard.id) {
                            hasDuplicate = true;
                            break;
                        }
                    }
                    if (hasDuplicate) {
                        break;
                    }
                }
            }
            if (distance < t && !hasDuplicate) {
                if (currentTop.card_class.cradId == e.card_class.cradId) {
                    if (currentTop.cards[0].is_touch == 0) {
                        result.push(topCard);
                    }
                } else {
                    let maxPrice = 100;
                    if (_duidie_view.gameIndex >= 3) {
                        maxPrice = 1e3;
                    }
                    if (currentTop.card_class.cradId == cardNameOrId.金币箱
                        && e.card_class.cradId == cardNameOrId.金币
                        && e.crad_fly_id != 11
                        && currentTop.card_class.Price < maxPrice) {
                        result.push(topCard);
                    }
                }
            }
        }
        return result;
    },
    e.maichu_jiance = function(e, t) {
        for (let a = e; a < t.length; a++) if (0 == t[a].card_class.isSellOut) return ! 1;
        return ! 0
    },
    e.goumai_jiance = function(e, t, a) {
        const targetPrice = _gameStateData.CardAttri[e].Price;
        let currentPrice = 0;
        for (let index = t; index < a.length; index++) {
            const cardClass = a[index].card_class;
            const cardId = cardClass.cradId;
            if (cardId != cardNameOrId.金币 && cardId != cardNameOrId.金币箱) {
                return false;
            }
            if (cardId == cardNameOrId.金币) {
                currentPrice += 1;
            } else {
                currentPrice += cardClass.Price;
            }
        }
        return !(currentPrice < targetPrice);
    },
    e.paichiAction = function(e, a, o, i, n, r) {
        if (undefined === r) {
            r = [];
        }
        if (o.length > 0) {
            for (let c = o,
s = 0; s < c.length; s++) if (c[s] && (c[s].paichiActionOpen(true), !a.updateY)) {
                let d = i * e,
l = n.getPosition().sub(c[s].node.getPosition()).normalize().div(1 / d),
u = n.getPosition().add(l),
p = r[0].node;
                if (r.length <= 0) {
                    p = n;
                }
                p.setPosition(t.updatePos(u, n.parent, p, r));
                for (let h = 1; h < r.length; h++) r[h] && (r[h].paiqi = true)
            }
        } else {
            a.paichiActionOpen(false);
        }
    },
    e.goumai = function(e, t) {
        const worldPos = e.shop_node.parent.convertToWorldSpaceAR(e.shop_node.getPosition());
        const targetPos = e.node.parent.convertToNodeSpaceAR(worldPos);
        const price = _gameStateData.CardAttri[t].Price;
        if (e.card_class.cradId == cardNameOrId.金币) {
            const cards = e.cards.slice();
            const usedCards = cards.splice(e.card_index, price);
            for (let index = 0; index < cards.length; index++) {
                cards[index].updateY_open();
            }
            for (let index = 0; index < usedCards.length; index++) {
                usedCards[index].onClose(1);
            }
        } else {
            e.updateDataAttr("Price", -1 * price);
        }
        _duidie_view.add_cardItem(parseInt(t), cc.v3(targetPos.x, targetPos.y), true);
    },
    e.maichu = function(e) {
        _audioMager.playAudioEff("金币");
        let totalPrice = 0;
        for (let index = 0; index < e.cards.length; index++) {
            totalPrice += e.cards[index].card_class.Price;
        }
        const cards = e.cards.slice();
        for (let index = 0; index < cards.length; index++) {
            cards[index].onClose(1);
        }
        _EventTargetMager.emit("updateRenWuList", 105),
        e.card_class.cradId == cardNameOrId.树枝 && _EventTargetMager.emit("updateRenWuList", 115),
        _duidie_view.sellCard(totalPrice)
    },
    e.hecheng_jiance = function(e) {
        const countMap = new Map();
        const cardMap = new Map();
        for (let index = 0; index < e.cards.length; index++) {
            const cardData = e.cards[index];
            if (!cardData.node || !cardData.node.active || cardData.is_active == 0 || !cardData.card_class) {
                continue;
            }
            const cardId = cardData.card_class.cradId + "";
            if (countMap.has(cardId)) {
                let count = countMap.get(cardId);
                count += 1;
                countMap.set(cardId, count);
            } else {
                countMap.set(cardId, 1);
            }
            cardMap.set(cardData.id, cardData);
        }
        const synthesisData = t.hecheng_jiance_utilFun(countMap);
        const result = [];
        if (synthesisData == null) {
            if (e.cards.length > 2) {
                for (let index = e.cards.length - 1; index > 0; index--) {
                    const map = new Map();
                    const localCountMap = new Map();
                    const currentCard = e.cards[index];
                    const prevIndex = index - 1;
                    if (prevIndex < 0) {
                        break;
                    }
                    const prevCard = e.cards[prevIndex];
                    if (currentCard && currentCard.node.active && currentCard.card_class && currentCard.node) {
                        const currentCardId = currentCard.card_class.cradId + "";
                        localCountMap.set(currentCardId, 1);
                        const prevCardId = prevCard.card_class.cradId + "";
                        localCountMap.set(prevCardId, 1);
                        const localSynthesisData = t.hecheng_jiance_utilFun(localCountMap);
                        if (localSynthesisData && localSynthesisData.type != hecheng_type.加工) {
                            map.set(currentCard.id, currentCard);
                            map.set(prevCard.id, prevCard);
                            const listData = new hechengList_class(localSynthesisData.type, localSynthesisData, prevCard, currentCard, map);
                            result.push(listData);
                        }
                    }
                }
            }
        } else {
            const listData = new hechengList_class(synthesisData.type, synthesisData, e.cards[0], e.cards[e.cards.length - 1], cardMap);
            result.push(listData);
        }
        return result;
    },
    e.hecheng_jiance_utilFun = function(e) {
        let a = _gameStateData.CardSynthesis,
o = null,
i = 0,
n = 0,
r = false,
c = "",
s = [cardNameOrId.村民, cardNameOrId.探险者, cardNameOrId.民兵, cardNameOrId.剑士, cardNameOrId.工匠, cardNameOrId.科学家, cardNameOrId.枪手, cardNameOrId.火枪手, cardNameOrId.渔夫, cardNameOrId.漂流者, cardNameOrId.水手, cardNameOrId.勇士, cardNameOrId.求生者, cardNameOrId.探索者, cardNameOrId.探照者, cardNameOrId.砍刀手, cardNameOrId.工程师, cardNameOrId.枪手, cardNameOrId.狗],
l = e.has(cardNameOrId.探索者 + ""),
_ = e.has(cardNameOrId.狗 + "");
        if (e.forEach(function(e, t) {
            n += e,
            -1 != s.indexOf(parseInt(t)) && (c = t, r = true)
        }), a.forEach(function(t) {
            let a = t,
r = true;
            i = 0;
            for (let s = 0; s < a.peifang.length; s++) {
                let l = a.peifang[s];
                i += l[1],
                0 != e.has(l[0]) && e.get(l[0]) == l[1] || (r = false)
            }
            if (r && i == n) {
                for (let u in o = new hecheng_class,
a) if (Object.prototype.hasOwnProperty.call(a, u)) {
                    let _ = a[u];
                    o[u] = _
                }
                if ("" != c) {
                    let f = _gameStateData.CardsList[c + ""],
g = "";
                    o.type == hecheng_type.探险 && (g = "ExplorationCoefficient"),
                    o.type == hecheng_type.加工 && (g = "ProcessingCoefficient"),
                    o.type == hecheng_type.采集 && (g = "AcquisitionCoefficient"),
                    o.times *= f[g]
                }
                return o
            }
        }), null == o && _duidie_view.gameIndex >= 1 && (e.forEach(function(t, a) {
            if ( - 1 != s.indexOf(parseInt(a))) {
                if (r = true, e.has(cardNameOrId.人 + "")) {
                    let o = e.get(cardNameOrId.人 + "") + 1;
                    e.set(cardNameOrId.人 + "", o)
                } else e.set(cardNameOrId.人 + "", t);
                e.delete(a)
            }
        }), r && a.forEach(function(t) {
            let a = t,
r = true;
            i = 0;
            for (let s = 0; s < a.peifang.length; s++) {
                let l = a.peifang[s];
                i += l[1],
                0 != e.has(l[0]) && e.get(l[0]) == l[1] || (r = false)
            }
            if (r && i == n) {
                for (let f in o = new hecheng_class,
a) if (Object.prototype.hasOwnProperty.call(a, f)) {
                    let g = a[f];
                    o[f] = g
                }
                if ("" != c) {
                    let m = _gameStateData.CardsList[c + ""],
y = "";
                    o.type == hecheng_type.探险 && (y = "ExplorationCoefficient"),
                    o.type == hecheng_type.加工 && (y = "ProcessingCoefficient"),
                    o.type == hecheng_type.采集 && (y = "AcquisitionCoefficient"),
                    o.times *= m[y]
                }
                return 4 == _duidie_view.gameIndex && o && "100074" == o.id && _ && (o = null),
                o
            }
        })), 2 == _duidie_view.gameIndex && o && "200056" == o.id && (o = null), 4 == _duidie_view.gameIndex && o && l) {
            console.log("来着了");
            const cloneData = t.deepClone(o);
            for (let resultIndex = 0; resultIndex < cloneData.result.length; resultIndex++) {
                let cardId = cloneData.result[resultIndex][0];
                if (-1 != _gameStateData.guaiwuCard.indexOf(cardId)) {
                    cloneData.result[resultIndex][2] -= 20;
                    if (cloneData.result[resultIndex][2] < 0) {
                        cloneData.result[resultIndex][2] = 0;
                    }
                }
            }
            if ("" != c && cloneData) {
                let y = _gameStateData.CardsList[c + ""],
v = "";
                cloneData.type == hecheng_type.探险 && (v = "ExplorationCoefficient"),
                cloneData.type == hecheng_type.加工 && (v = "ProcessingCoefficient"),
                cloneData.type == hecheng_type.采集 && (v = "AcquisitionCoefficient"),
                cloneData.times *= y[v]
            }
            return cloneData
        }
        return o
    },
    e.duibiCards = function(e, t) {
        if (!e || !t || e.length <= 0 || t.length <= 0) return ! 1;
        if (e.length != t.length) return ! 1;
        for (let a = 0; a < e.length; a++) if (e[a].id != t[a].id) return ! 1;
        return ! 0
    },
    e.randomLantu = function(e, t) {
        if (undefined === e) {
            e = 1;
        }
        if (undefined === t) {
            t = null;
        }
        let result = [];
        let sourceList = _gameStateData.lantuCardList.slice();
        if (t) {
            sourceList = t.slice();
        }
        const canUseList = [];
        for (let index = 0; index < sourceList.length; index++) {
            let cardId = sourceList[index];
            if (_userData.lantu_data.indexOf(cardId) == -1) {
                canUseList.push(cardId);
            }
        }
        if (canUseList.length > 0) {
            result = NumberUtil.getRandomArrayElements(canUseList, e);
        }
        return result;
    },
    e.jianceCardsType = function(e, t) {
        for (let a = 0; a < t.cards.length; a++) if (t.cards[a].card_class.cradId != e) return ! 1;
        return ! 0
    },
    e.cardEffect = function(e) {
        if (e.card_class.IsControlled) {
            let t = "动物围栏";
            switch (e.card_class.Type) {
                case card_type.ziyuan:
                    switch (t = "尸体", e.card_class.cradId) {
                    case cardNameOrId.骨头:
                    case cardNameOrId.砖:
                    case cardNameOrId.燧石:
                    case cardNameOrId.铁棒:
                    case cardNameOrId.木板:
                    case cardNameOrId.大便:
                    case cardNameOrId.树枝:
                    case cardNameOrId.石头:
                    case cardNameOrId.木头:
                        t = "骨头";
                    break;
                    case cardNameOrId.金币:
                        t = "金币";
                    break;
                    case cardNameOrId.铁矿:
                        t = "动物围栏";
                    break;
                    case cardNameOrId.宝箱:
                    case cardNameOrId.旧书:
                    case cardNameOrId.剑:
                    case cardNameOrId.矛:
                    case cardNameOrId.地图:
                        t = "浆果丛_0" + NumberUtil.randomNum(1, 3);
                }
                break;
                case card_type.didian:
                    t = "动物围栏";
                break;
                case card_type.renlei:
                    switch (t = "探索者", e.card_class.cradId) {
                    case cardNameOrId.狗:
                        t = "狗";
                    break;
                    case cardNameOrId.婴儿:
                        t = "浆果丛_0" + NumberUtil.randomNum(1, 3);
                }
                break;
                case card_type.jiegou:
                    switch (t = "动物围栏", e.card_class.cradId) {
                    case cardNameOrId.浆果丛:
                    case cardNameOrId.金币箱:
                    case cardNameOrId.旅行马车:
                    case cardNameOrId.仓库:
                        t = "浆果丛_0" + NumberUtil.randomNum(1, 3);
                }
                _audioMager.playAudioEff(t);
                break;
                case card_type.shiwu:
                    t = "骨头";
                break;
                case card_type.guaiwu:
                case card_type.lantu:
                    t = "浆果丛_0" + NumberUtil.randomNum(1, 3);
            }
            _audioMager.playAudioEff(t)
        }
    },
    e.cardIdOrLantuId = function(e) {
        switch (e) {
            case cardNameOrId.仓库:
        }
    },
    e.battleQueue = function(e) {
        if (e.battleTarget.length <= 0) {
            return;
        }
        const renleiList = [];
        const guaiwuList = [];
        const firstTargetBattleList = e.battleTarget[0].battleTarget.slice();
        const battleTargetList = e.battleTarget.slice();
        for (let index = 0; index < firstTargetBattleList.length; index++) {
            const targetCard = firstTargetBattleList[index];
            if (targetCard.card_class.Type == card_type.renlei) {
                renleiList.push(targetCard);
            }
            if (targetCard.card_class.Type == card_type.guaiwu) {
                guaiwuList.push(targetCard);
            }
        }
        for (let index = 0; index < battleTargetList.length; index++) {
            const targetCard = battleTargetList[index];
            if (targetCard.card_class.Type == card_type.renlei) {
                renleiList.push(targetCard);
            }
            if (targetCard.card_class.Type == card_type.guaiwu) {
                guaiwuList.push(targetCard);
            }
        }
        for (let index = 0; index < guaiwuList.length; index++) {
            guaiwuList[index].node.position = guaiwuList[0].node.position;
            guaiwuList[index].node.x += guaiwuList[0].node.x + 70 * index;
        }
        for (let index = 0; index < renleiList.length; index++) {
            renleiList[index].node.position = renleiList[0].node.position;
            renleiList[index].node.x += renleiList[0].node.x + 70 * index;
        }
    },
    e.guaiwuBao = function(e) {
        if (!e || !e.node) {
            return;
        }
        let position = e.node.position,
dropDataList = _gameStateData.AnimalsDropItem,
targetDropData = null;
        for (let key in dropDataList) {
            if (Object.prototype.hasOwnProperty.call(dropDataList, key) && e.card_class.cradId == parseInt(key)) {
                targetDropData = dropDataList[key];
            }
        }
        if (!targetDropData) {
            return;
        }
        let totalRate = 0;
        for (let index = 0; index < targetDropData.result.length; index++) {
            totalRate += targetDropData.result[index][1];
        }
        let dropCardIds = [];
        for (let index = 0; index < targetDropData.number; index++) {
            const randomRate = Math.random() * totalRate;
            let sumRate = 0;
            for (let resultIndex = 0; resultIndex < targetDropData.result.length; resultIndex++) {
                sumRate += targetDropData.result[resultIndex][1];
                if (randomRate < sumRate) {
                    let cardId = parseInt(targetDropData.result[resultIndex][0]);
                    dropCardIds.push(cardId);
                    _duidie_view.add_card(cardId, position, NumberUtil.randomNum(1, 8));
                    break;
                }
            }
        }
    },
    e.getCard = function(e) {
        let children = _duidie_view.card_parent.children;
        for (let t = 0; t < children.length; t++) {
            let a = children[t];
            if (a.getComponent(card).id == e) return a.getComponent(card)
        }
        return null
    },
    e.getTypeCard = function(e, t) {
        if (undefined === t) {
            t = false;
        }
        let count = 0;
        let children = _duidie_view.card_parent.children;
        for (let index = 0; index < children.length; index++) {
            let child = children[index];
            if (child.getComponent(card).card_class.Type == e && child.getComponent(card).is_siwang == 0) {
                count += 1;
            }
        }
        return count;
    },
    e.cardDataPre = function(e) {
        let a = e.getComponent(card),
o = new card_attr_class;
        for (let i in o) Object.prototype.hasOwnProperty.call(o,
i) && (o[i] = a[i]);
        if (o.cardsIdList = [], o.battleTargetIdList = [], a.cards.length > 1) {
            for (let r = 0; r < a.cards.length; r++) {
                o.cardsIdList.push(a.cards[r].id);
            }
        }
        if (a.battleTarget.length > 0) {
            for (let r = 0; r < a.battleTarget.length; r++) {
                o.battleTargetIdList.push(a.battleTarget[r].id);
            }
        }
        return a.cardJinDu && (o.carJinduTime = a.cardJinDu.time),
        a.cardJinDuGuang && (o.carJinduTimeGuang = a.cardJinDuGuang.time),
        o.positionX = e.x,
        o.positionY = e.y,
        t.deepClone(o)
    },
    e.yingerGailV = function() {
        for (let e = [[1, 90], [2, 3], [4, 2], [6, 1], [8, 1], [10, 1], [15, 1], [20, 1]],
t = 0,
a = 0; a < e.length; a++) if (100 * Math.random() < (t += e[a][1])) return e[a][0];
        return 1
    },
    e.getDataJson = function(e) {
        undefined === e && (e = ""),
        cc.resources.load("json/TaskList" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载TaskList.json文件出错:", e);
            let a = t.json;
            for (let o in _gameStateData.TaskList.clear(),
_gameStateData.renwuIdArray = [],
a) Object.prototype.hasOwnProperty.call(a,
o) && _gameStateData.renwuIdArray.push(o);
            for (let o in a) if (Object.prototype.hasOwnProperty.call(a, o)) {
                let i = a[o],
n = new renwu_class;
                for (let r in i) if (Object.prototype.hasOwnProperty.call(i, r)) {
                    let c = i[r];
                    n[r] = c,
                    n.id = o
                }
                _gameStateData.TaskList.set(o, n)
            }
        }),
        cc.resources.load("json/StackableGroup" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载StackableGroup.json文件出错:", e);
            _gameStateData.StackableGroup = t.json
        }),
        cc.resources.load("json/IdeaAttr" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载IdeaAttr.json文件出错:", e);
            _gameStateData.IdeaAttr = t.json
        }),
        cc.resources.load("json/CardSynthesis" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载CardSynthesis.json文件出错:", e);
            _gameStateData.CardSynthesis.clear();
            let a = t.json;
            for (let o in a) if (Object.prototype.hasOwnProperty.call(a, o)) {
                let i = a[o],
n = new hecheng_class;
                for (let r in i) if (Object.prototype.hasOwnProperty.call(i, r)) {
                    let c = i[r];
                    n[r] = c,
                    n.id = o
                }
                _gameStateData.CardSynthesis.set(o, n)
            }
        }),
        cc.resources.load("json/CardsList" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载CardsList.json文件出错:", e);
            _gameStateData.CardsList = t.json;
            let a = _gameStateData.CardsList;
            for (let o in _gameStateData.lantuCardList = [],
a) Object.prototype.hasOwnProperty.call(a,
o) && a[o].Type == card_type.lantu && _gameStateData.lantuCardList.push(parseInt(o))
        }),
        "3" != e && "4" != e && (cc.resources.load("json/CardAttri" + e, cc.JsonAsset,
        function(e,
t) {
            if (e) return commonTool.appLog("加载CardAttri.json文件出错:", e);
            _gameStateData.CardAttri = t.json
        }), cc.resources.load("json/CardItemAttr" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载CardItemAttr.json文件出错:", e);
            _gameStateData.CardItemAttr = t.json
        })),
        "3" == e && cc.resources.load("json/StrangeEntrance3", cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载StrangeEntrance.json文件出错:", e);
            _gameStateData.StrangeEntrance = t.json
        }),
        cc.resources.load("json/AnimalsDropItem" + e, cc.JsonAsset,
        function(e, t) {
            if (e) return commonTool.appLog("加载AnimalsDropItem.json文件出错:", e);
            _gameStateData.AnimalsDropItem = t.json
        })
    },
    e.zhengping = function() {
        _duidie_view.node.stopAllActions();
        let e = cc.repeat(cc.sequence(cc.moveBy(.02, cc.v2(4, 4)), cc.moveBy(.04, cc.v2( - 8, -8)), cc.moveBy(.02, cc.v2(4, 4)), cc.callFunc(function() {
            _duidie_view.node.setPosition(0, 0)
        })), 1);
        _duidie_view.node.runAction(e)
    },
    e.baozha = function(e, a, o) {
        if (undefined === a) {
            a = 396;
        }
        if (undefined === o) {
            o = 200;
        }
        const range = a;
        const shakeAction = cc.repeat(cc.sequence(cc.moveBy(.02, cc.v2(4, 4)), cc.moveBy(.04, cc.v2( - 8, -8)), cc.moveBy(.02, cc.v2(4, 4)), cc.callFunc(function() {
            _duidie_view.node.setPosition(0, 0)
        })), 2);
        _audioMager.playAudioEff("baozha");
        _duidie_view.node.runAction(shakeAction);
        const count = _duidie_view.card_parent.childrenCount;
        const boomTargets = [];
        for (let index = 0; index < count; index++) {
            const childNode = _duidie_view.card_parent.children[index];
            if (childNode && childNode.active && childNode.getComponent(card) && e.sub(childNode.position).mag() < range) {
                const cardData = [childNode.getComponent(card).id, childNode.getComponent(card).card_class.cradId, childNode.x, childNode.y];
                if ("cardItem" == childNode.name) {
                    if (!_duidie_view.baozhaCardItemList.has(childNode.getComponent(card).id + "")) {
                        cardData.push(childNode.getComponent("cardItem").cardItem_class.cardItemId);
                        _duidie_view.baozhaCardItemList.set(childNode.getComponent(card).id + "", cardData);
                    }
                } else if (!_duidie_view.baozhaCardList.has(childNode.getComponent(card).id + "") && childNode.getComponent(card).card_class.cradId != cardNameOrId.炸弹) {
                    let cardStateData = t.cardDataPre(childNode);
                    _duidie_view.baozhaCardList.set(childNode.getComponent(card).id + "", cardStateData);
                }
                boomTargets.push(cardData);
            }
        }
        if (0 == _duidie_view.is_wanhui && boomTargets.length > 0 && !_gameStateData.scene.getChildByName("wanhuisunshi_panel")) {
            _duidie_view.is_wanhui = true;
            const timer = setTimeout(function() {
                clearTimeout(timer);
                _poolNodeMager.getPoolNode(KEY.poolName.wanhuisunshi_panel, null, true, {
                    callBack: function(e) {
                        if (!e && _duidie_view && _duidie_view.node && t.getTypeCard(card_type.renlei) <= 0) {
                            _poolNodeMager.getPoolNode(KEY.poolName.gameStop_panel, null, true, {
                                callBack: function() {
                                    _duidie_view.onClose(1);
                                }
                            });
                        }
                    }
                });
            }, 500);
        }
        for (let v = 0; v < 9; v++) _poolNodeMager.getPoolNode(KEY.poolName.suipian, _duidie_view.card_effect, true, {
            pos: e,
            number: v,
            _vector: o
        });
        for (let f = 0; f < boomTargets.length; f++) {
            for (let v = 0; v < count; v++) {
                const childNode = _duidie_view.card_parent.children[v];
                if (childNode && childNode.active && childNode.getComponent(card) && childNode.getComponent(card).id == boomTargets[f][0]) {
                    childNode.getComponent(card).baozha();
                    break;
                }
            }
        }
    },
    e.deepClone = function(e) {
        const cacheMap = new WeakMap;
        function isComplexType(target) {
            return "object" == typeof target && target || "function" == typeof target
        }

        function cloneValue(target) {
            if (!isComplexType(target)) {
                return target;
            }

            if ([Date, RegExp].includes(target.constructor)) {
                return new target.constructor(target);
            }

            if ("function" == typeof target) {
                return new Function("return " + target.toString())();
            }

            const cacheValue = cacheMap.get(target);
            if (cacheValue) {
                return cacheValue;
            }

            if (target instanceof Map) {
                const mapClone = new Map;
                cacheMap.set(target, mapClone);
                target.forEach(function(value, key) {
                    mapClone.set(key, isComplexType(value) ? cloneValue(value) : value);
                });
                return mapClone;
            }

            if (target instanceof Set) {
                const setClone = new Set;
                cacheMap.set(target, setClone);
                target.forEach(function(value) {
                    setClone.add(isComplexType(value) ? cloneValue(value) : value);
                });
                return setClone;
            }

            const ownKeys = Reflect.ownKeys(target);
            const descriptors = Object.getOwnPropertyDescriptors(target);
            const objectClone = Object.create(Object.getPrototypeOf(target), descriptors);
            cacheMap.set(target, objectClone);
            ownKeys.forEach(function(key) {
                const value = target[key];
                objectClone[key] = isComplexType(value) ? cloneValue(value) : value;
            });
            return objectClone;
        }

        return cloneValue(e)
    },
    e.getGuangSize = function(e) {
        let t = 220;
        switch (e) {
            case cardNameOrId.萤火虫群:
            case cardNameOrId.探照者:
                t = 150;
            break;
            case cardNameOrId.萤火虫灯:
            case cardNameOrId.火把:
                t = 400;
            break;
            case cardNameOrId.篝火:
                t = 450;
            break;
            case cardNameOrId.火坑:
                t = 500;
            break;
            case cardNameOrId.燃油灯:
                t = 700;
            break;
            case cardNameOrId.灯泡:
                t = 600;
            break;
            case cardNameOrId.无限灯塔:
                t = 2560;
        }
        return t
    },
    e.getGuangTime = function(e) {
        let t = 120;
        switch (e) {
            case cardNameOrId.萤火虫灯:
                t *= 2;
            break;
            case cardNameOrId.火把:
                t /= 2;
            break;
            case cardNameOrId.篝火:
                t = t;
            break;
            case cardNameOrId.火坑:
                t *= 1.5;
            break;
            case cardNameOrId.燃油灯:
            case cardNameOrId.灯泡:
                t *= 4;
            break;
            case cardNameOrId.无限灯塔:
                t = _duidie_view.card_parent.width;
        }
        return t
    },
    e.judgeGuangPos = function(e, t) {
        if (undefined === t) {
            t = null;
        }
        let touchOffset = 0;
        if (t) {
            touchOffset = 65;
        }
        for (let index = 0; index < _duidie_view.card_parent.children.length; index++) {
            const currentCard = _duidie_view.card_parent.children[index].getComponent(card);
            const inGuangArray = _duidie_view.guangArray.indexOf(currentCard.card_class.cradId) !== -1;
            if (inGuangArray && e.sub(currentCard.node.position).len() + touchOffset < currentCard.guangSize) {
                return false;
            }
        }
        return true
    },
    e.randomPos = function(e) {
        const limitX = _duidie_view.card_parent.width / 2 - _duidie_view.card_parent.children[0].width / 2;
        const limitY = _duidie_view.card_parent.height / 2 - _duidie_view.card_parent.children[0].height / 2;
        const randomPosition = cc.v3(NumberUtil.randomNum( - limitX, limitX), NumberUtil.randomNum( - limitY, limitY));
        const isMonster = [cardNameOrId.丧尸, cardNameOrId.蜘蛛, cardNameOrId.老鼠, cardNameOrId.狂暴丧尸].indexOf(e) != -1;
        if (!isMonster) {
            return randomPosition;
        }
        if (t.judgeGuangPos(randomPosition)) {
            return randomPosition;
        }
        if (_duidie_view.maskOpen) {
            return randomPosition;
        }
        t.randomPos(e);
        return;
    },
    e.parent = null,
    t = o([g], e)
} )());
export default m;



