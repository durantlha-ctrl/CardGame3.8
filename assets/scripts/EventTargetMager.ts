import * as cc from "cc";
/**
 * 全局事件总线（cc.EventTarget 单例）。
 * 业务模块通过 _EventTargetMager.on / emit / off 订阅与广播事件。
 */
class EventTargetMager {
    private static _instace: cc.EventTarget | null = null;

    static get Instace(): cc.EventTarget {
        if (!EventTargetMager._instace) {
            EventTargetMager._instace = new cc.EventTarget();
        }
        return EventTargetMager._instace;
    }
}

export const _EventTargetMager: cc.EventTarget = EventTargetMager.Instace;
export default EventTargetMager;
