import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { LQCollide } from "./lq_collide";


@ccclass
export default class LQCollideBase extends cc.Component {
    @property
    auto_update_point = true;

    find_collide(): LQCollide {
        const collide = this.node.getComponent(LQCollide);
        if (collide) {
            return collide;
        }

        return null;
    }

    onLoad() {
        const collide = this.find_collide();
        if (collide) {
            collide.init_lq_collide();
        }
    }

    onEnable() {
        const collide = this.find_collide();
        if (collide) {
            collide.enable_lq_collide();
        }
    }

    onDisable() {
        const collide = this.find_collide();
        if (collide) {
            collide.disable_lq_collide();
        }
    }

    onDestroy() {
        this.find_collide();
    }

    onFocusInEditor() {
        this.find_collide();
    }

    onLostFocusInEditor() {
        this.find_collide();
    }

    resetInEditor() {
        this.find_collide();
    }

    update() {
    }

}
export { LQCollideBase };
