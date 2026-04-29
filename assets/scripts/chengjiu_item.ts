import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { _gameStateData, _userData } from "./gameDataManager";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";

@ccclass
export default class chengjiu_item extends winRootNode {
    paretnCom: any = null;

    inint() {
    }

    onOpen(data: any = {}) {
        this.paretnCom = data.paretnCom;

        if (!data.key) {
            return;
        }

        const achievement = _gameStateData.Achievement[data.key];
        const isComplete = _userData.chengjiuList.indexOf(data.key) !== -1;

        this.node.getChildByName("gou").active = isComplete;
        this.node.getChildByName("miaoshu").getComponent(cc.Label).string = achievement.Task;
        this.node.getChildByName("chenghao").getComponent(cc.Label).string = achievement.Title;
    }

    onClose() {
        this.node.setScale(1, 1, 1);
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear() {
    }

    start() {
    }

}
