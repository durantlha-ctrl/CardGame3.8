// @ts-nocheck
import * as cc from "cc";
/**
 * 节点对象池：按 prefab uuid 缓存节点，避免频繁创建/销毁 cc.Node。
 * 取节点时如果池中已有，则复用并重置其动画 / 粒子状态；
 * 回收时如果含粒子，会等粒子停止后再放回池中。
 */
export class LQPoolUtil {
    /** 池子按 prefab.uuid 索引；每个 entry 是一组可复用的节点。 */
    static any_pool: { [uuid: string]: cc.Node[] } = {};

    /**
     * 重置节点上的动画与骨骼动画，让它从头开始播。
     * 也会递归处理所有子节点。
     */
    static reset_ani(node: cc.Node): void {
        const animation = node.getComponent(cc.Animation);
        if (animation) {
            const clip = animation.currentClip ? animation.currentClip : animation.defaultClip;
            if (!clip) {
                return;
            }
            if (animation.playOnLoad && clip && clip.wrapMode === cc.WrapMode.Normal) {
                animation.play(clip.name);
            }
        } else {
            const skeleton = node.getComponent(sp.Skeleton);
            if (skeleton && !skeleton.loop) {
                skeleton.setAnimation(0, skeleton.animation, false);
            }
        }

        for (let i = 0; i < node.childrenCount; i++) {
            const child = node.children[i];
            LQPoolUtil.reset_ani(child);
        }
    }

    /**
     * 递归停止节点上的所有粒子。
     * @param node 待停止的节点
     * @param state 用 has 字段记录是否真的停止过粒子，方便回收逻辑判断
     */
    static recursion_stop_particle(node: cc.Node, state: { has: boolean }): void {
        const ps = node.getComponent(cc.ParticleSystem);
        if (ps) {
            ps.stopSystem();
            state.has = true;
            ps.node.opacity = 0;
        }

        for (let i = 0; i < node.childrenCount; i++) {
            const child = node.children[i];
            LQPoolUtil.recursion_stop_particle(child, state);
        }
    }

    /** 重新启动节点上的所有粒子，并恢复其透明度。 */
    static recursion_reset_particle(node: cc.Node): void {
        if (!node.isValid) {
            return;
        }
        const ps = node.getComponent(cc.ParticleSystem);
        if (ps) {
            ps.resetSystem();
            ps.node.opacity = 255;
        }

        for (let i = 0; i < node.childrenCount; i++) {
            const child = node.children[i];
            LQPoolUtil.recursion_reset_particle(child);
        }
    }

    /**
     * 从池中拿一个 prefab 实例；如果池中没有可用节点，则 cc.instantiate 一份新的。
     * @param parent 取出后挂到的父节点
     * @param prefab 用于实例化（且作为池索引）的 prefab
     */
    static get_node_from_pool(parent: cc.Node, prefab: cc.Prefab): cc.Node {
        const uuid = (prefab as any)._uuid;
        let pool = LQPoolUtil.any_pool[uuid];
        if (!pool) {
            LQPoolUtil.any_pool[uuid] = [];
            pool = LQPoolUtil.any_pool[uuid];
        }

        let node: any = pool.pop();
        if (node && node.isValid) {
            node.active = true;
            node.is_from_pool = true;
            LQPoolUtil.reset_ani(node);
        } else {
            node = cc.instantiate(prefab);
            node.recovery_uuid = uuid;
            node.is_from_pool = false;
            parent.addChild(node);
        }
        return node;
    }

    /** 简单的去重 push：避免同一个节点被回收两次。 */
    static check_pool_push(pool: cc.Node[], node: cc.Node): void {
        for (let i = 0; i < pool.length; i++) {
            if (pool[i] === node) {
                console.warn("池子不能重复添加节点", node.name, (node as any).recovery_uuid);
                return;
            }
        }
        node.active = false;
        pool.push(node);
    }

    /**
     * 把节点放回池中。
     * - 如果节点上有正在播的粒子，先 stopSystem() 再延时 500ms 重置 / 入池，避免显示残留；
     * - 如果节点不是从池中拿出来的（recovery_uuid 不存在），则直接销毁。
     */
    static push_node_to_pool(node: any): void {
        if (node.recovery_uuid && LQPoolUtil.any_pool[node.recovery_uuid]) {
            const state = { has: false };
            LQPoolUtil.recursion_stop_particle(node, state);

            if (state.has) {
                const oldOpacity = node.opacity;
                node.opacity = 0;
                setTimeout(() => {
                    LQPoolUtil.recursion_reset_particle(node);
                    node.opacity = oldOpacity;
                    LQPoolUtil.check_pool_push(LQPoolUtil.any_pool[node.recovery_uuid], node);
                }, 500);
                return;
            }

            LQPoolUtil.check_pool_push(LQPoolUtil.any_pool[node.recovery_uuid], node);
            return;
        }

        if (node.isValid) {
            node.destroy();
        }
    }
}
