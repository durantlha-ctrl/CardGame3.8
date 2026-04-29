// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { _gameStateData } from "./gameDataManager";
import { KEY } from "./KEY";

/**
 * 弹窗 / 视图节点管理器（单例 _winNodeMager）。
 *
 * 视图根节点缓存在 nodes[viewName]，常用视图（isCommonlyUsed=true）隐藏时
 * 仅 removeFromParent 保留实例，反之直接 destroy 并清缓存。
 */
class WinNodeMager {
    private static _instace: WinNodeMager | null = null;

    nodes: { [name: string]: cc.Node } = {};

    static get Instace(): WinNodeMager {
        if (!WinNodeMager._instace) {
            WinNodeMager._instace = new WinNodeMager();
        }
        return WinNodeMager._instace;
    }

    load(viewName: string, callback: (node: cc.Node) => void): void {
        cc.loader.loadRes(
            "prefab/prefabView/" + KEY.ViewCF[viewName].prefab,
            cc.Prefab,
            (err: any, prefab: cc.Prefab) => {
                if (err) {
                    console.error("--------游戏视图加载失败:", err);
                } else if (prefab) {
                    this.nodes[viewName] = cc.instantiate(prefab);
                    callback(this.nodes[viewName]);
                }
            }
        );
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
            } catch (_err) {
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

    showWinNode(
        viewName: string,
        parent?: cc.Node,
        triggerOnOpen: boolean = true,
        openArgs?: any,
        afterShown?: (node: cc.Node) => void
    ): void {
        if (parent === undefined) {
            parent = _gameStateData.scene;
        }
        if (!parent) {
            parent = _gameStateData.scene;
        }

        if (this.nodes[viewName] != null) {
            const node = this.nodes[viewName];
            this.forceSystemFont(node);
            node.parent = parent;
            const com = node.getComponent(viewName);
            if (com && triggerOnOpen) {
                com.onOpen(openArgs);
            }
            if (afterShown) {
                afterShown(node);
            }
            return;
        }

        this.load(viewName, (node: cc.Node) => {
            this.forceSystemFont(node);
            node.parent = parent;
            const com = node.getComponent(viewName);
            if (com && triggerOnOpen) {
                com.onOpen(openArgs);
            }
            if (afterShown) {
                afterShown(node);
            }
        });
    }

    hideWinNode(viewName: string): void {
        const node = this.nodes[viewName];
        if (node) {
            const com = node.getComponent(viewName);
            if (com) {
                com.unscheduleAllCallbacks();
            }
        }

        if (!this.nodes[viewName]) {
            return;
        }

        if (KEY.ViewCF[viewName].isCommonlyUsed) {
            this.nodes[viewName].removeFromParent();
            this.nodes[viewName].active = false;
        } else {
            this.nodes[viewName].destroy();
            this.nodes[viewName] = undefined;
            console.log("销毁视图:", viewName);
        }
    }
}

export default WinNodeMager;
export const _winNodeMager: WinNodeMager = WinNodeMager.Instace;
