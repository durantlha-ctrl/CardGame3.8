// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { cardNameOrId } from "./enum_type";
import { commonTool } from "./commonFunction";
import { KEY } from "./KEY";
import { _gameStateData } from "./gameDataManager";
import kapai from "./kapai";

/**
 * 节点对象池管理器（单例 _poolNodeMager）。
 *
 * - load 时按 KEY.POOLCF 配置加载 prefab，若 usePool=true 则首个实例放入 NodePool；
 * - getPoolNode 时为 "card" 类型按 cradId 动态绑定不同脚本（普通 kapai / 特殊 card_xxxxx）；
 * - putPoolNode 时遵循 maxCount 上限，超出则直接 destroy。
 */
class PoolNodeMager {
    private static _instace: PoolNodeMager | null = null;

    nodes: { [name: string]: any } = {};

    static get Instace(): PoolNodeMager {
        if (!PoolNodeMager._instace) {
            PoolNodeMager._instace = new PoolNodeMager();
        }
        return PoolNodeMager._instace;
    }

    load(name: string, callback: (node: cc.Node) => void): void {
        cc.loader.loadRes("prefab/prefabPool/" + KEY.POOLCF[name].prefab, (err: any, prefab: any) => {
            if (err) {
                console.error("--------对象池加载预制失败:", err);
                return;
            }
            if (!prefab) {
                return;
            }

            this.nodes[name] = prefab;
            let firstNode = cc.instantiate(prefab);
            let result: cc.Node = firstNode;

            if (KEY.POOLCF[name].usePool && !this.nodes[name + "Pool"]) {
                this.nodes[name + "Pool"] = new cc.NodePool();
                this.nodes[name + "Pool"].put(firstNode);
                result = this.nodes[name + "Pool"].get();
            }
            callback(result);
        });
    }

    private forceSystemFont(root: cc.Node): void {
        if (!root || !root.isValid) {
            return;
        }
        const labelCtor = cc.Label as any;
        if (!labelCtor) {
            return;
        }
        const stack: cc.Node[] = [root];
        while (stack.length > 0) {
            const current = stack.pop();
            if (!current || !current.isValid) {
                continue;
            }
            try {
                const comps = (current as any)._components as any[];
                if (comps && comps.length > 0) {
                    for (let ci = 0; ci < comps.length; ci++) {
                        const comp = comps[ci] as any;
                        if (!comp || !(comp instanceof labelCtor) || !comp.node || !comp.node.isValid) {
                            continue;
                        }
                        comp.font = null;
                        comp.useSystemFont = true;
                        comp._font = null;
                        comp._isSystemFontUsed = true;
                        if (!comp.fontFamily) {
                            comp.fontFamily = "Arial";
                        }
                        if (comp.markForUpdateRenderData) {
                            comp.markForUpdateRenderData(true);
                        }
                    }
                }
            } catch (_err: any) {
            }

            const children = current.children || [];
            for (let i = 0; i < children.length; i++) {
                const child = children[i];
                if (child) {
                    stack.push(child);
                }
            }
        }
    }

    getPoolNode(
        name: string,
        parent?: cc.Node,
        triggerOnOpen: boolean = true,
        openArgs?: any,
        afterShown?: (node: cc.Node) => void
    ): void {
        if (parent === undefined) {
            parent = _gameStateData.scene;
        }
        if (parent == null) {
            parent = _gameStateData.scene;
        }

        const onNodeReady = (node: cc.Node): void => {
            if (parent && node && parent.isValid) {
                let component: string = name;

                if (name === "card") {
                    component = "kapai";
                    const cradIdNum = openArgs && openArgs.cradId != null ? parseInt(openArgs.cradId + "") : NaN;
                    const isTeshu = !Number.isNaN(cradIdNum) && _gameStateData.teshuCard.indexOf(cradIdNum) !== -1;

                    if (isTeshu) {
                        component = "card_" + openArgs.cradId;

                        if (
                            cradIdNum === cardNameOrId.牛 ||
                            cradIdNum === cardNameOrId.鸡 ||
                            cradIdNum === cardNameOrId.兔子
                        ) {
                            component = "card_50001";
                        }
                        if (_gameStateData.guaiwuCard.indexOf(cradIdNum) !== -1) {
                            component = "card_50004";
                        }

                        const specialCtor = cc.js.getClassByName(component) as any;
                        if (specialCtor) {
                            if (!node.getComponent(component)) {
                                node.addComponent(component);
                            }
                        } else {
                            commonTool.appLog(component + "脚本未注册，回退到kapai");
                            component = "kapai";
                            if (!node.getComponent(kapai as any)) {
                                node.addComponent(kapai);
                            }
                        }
                    } else if (!node.getComponent(kapai as any)) {
                        node.addComponent(kapai);
                    }
                }

                this.forceSystemFont(node);
                parent.addChild(node);

                const com = node.getComponent(component);
                if (com && triggerOnOpen) {
                    com.onOpen(openArgs);
                } else {
                    commonTool.appLog(component + "预制脚本找不到");
                }
            }

            if (afterShown) {
                afterShown(node);
            }
        };

        if (this.nodes[name] != null && KEY.POOLCF[name].usePool && this.nodes[name + "Pool"].size() > 0) {
            onNodeReady(this.nodes[name + "Pool"].get());
        } else {
            this.load(name, (node: cc.Node) => onNodeReady(node));
        }
    }

    getCountPoolNode(name: string, count: number, callback?: (nodes: cc.Node[]) => void): cc.Node[] {
        const result: cc.Node[] = [];

        const collect = (node: cc.Node): void => {
            result.push(node);
            if (result.length === count && callback) {
                callback(result);
            }
        };

        for (let i = 0; i < count; i++) {
            if (this.nodes[name] != null) {
                if (KEY.POOLCF[name].usePool) {
                    if (this.nodes[name + "Pool"].size() > 0) {
                        const node = this.nodes[name + "Pool"].get();
                        collect(node);
                    } else {
                        this.load(name, collect);
                    }
                } else {
                    this.load(name, collect);
                }
            } else {
                this.load(name, collect);
            }
        }

        return result;
    }

    putPoolNode(name: string, node: cc.Node): void {
        const com = node.getComponent(name);
        if (com) {
            com.unscheduleAllCallbacks();
        }
        if (
            KEY.POOLCF[name] &&
            KEY.POOLCF[name].usePool &&
            KEY.POOLCF[name].maxCount > this.nodes[name + "Pool"].size()
        ) {
            this.nodes[name + "Pool"].put(node);
        } else {
            node.destroy();
        }
    }
}

export default PoolNodeMager;
export const _poolNodeMager: PoolNodeMager = PoolNodeMager.Instace;
