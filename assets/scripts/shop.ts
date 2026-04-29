import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { commonTool } from "./commonFunction";
import { LQCollide } from "./lq_collide";

/**
 * 商店摊位组件（卡牌可拖到上面售卖/购买）。
 * 实际买卖判定由 cardUtil.maichu / goumai 调用，这里只负责底图展示与碰撞回调。
 */
@ccclass
export default class shop extends LQCollide {
    on_collide(...args: any[]): void {}
    on_enter(...args: any[]): void {}
    on_exit(...args: any[]): void {}

    /**
     * 切换商店底图。默认显示"出售"图。
     */
    updateSprite(spriteName: string = "chushoukapian"): void {
        console.log("季来了", spriteName);
        commonTool.updateSprite("shopcard/" + spriteName, this.node);
    }
}
