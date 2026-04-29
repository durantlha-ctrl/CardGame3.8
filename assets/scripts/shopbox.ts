import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { LQCollide } from "./lq_collide";

/**
 * 商店"承载盒"碰撞体（背景挂条）。
 * 仅作为占位的可碰撞容器，无具体业务逻辑。
 */
@ccclass
export default class shopbox extends LQCollide {
    on_collide(...args: any[]): void {}
    on_enter(...args: any[]): void {}
    on_exit(...args: any[]): void {}
}
