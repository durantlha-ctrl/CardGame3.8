// @ts-nocheck
import * as cc from "cc";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";

const { ccclass, property } = cc._decorator;

/**
 * 首屏 Scene：协议 → 实名 → 热更 → 进入主场景。
 */
@ccclass
export default class FirstScene extends cc.Component {
    @property(cc.Node)
    XieYiNode: cc.Node | null = null;

    @property(cc.Node)
    ShiMingNode: cc.Node | null = null;

    @property(cc.Node)
    hotUpdateBg: cc.Node | null = null;

    @property(cc.Node)
    hotUpdateView1: cc.Node | null = null;
    isShowHotUpdate = false;
    hotUpdateRun = false;
    hotUpdateNum = 0;
    loadSubList: string[] = ["res"];
    loadNum = 0;

    onLoad(...args: any[]) {
        if (this.XieYiNode) {
            this.XieYiNode.active = false;
        }
        if (this.ShiMingNode) {
            this.ShiMingNode.active = false;
        }

        this.androidEvent();

        const channel = AndroidApi.get().sendJavaGetChannel();
        if (channel === "OPPO") {
            this.node.getChildByName("ruanzhu").active = true;
        }

        const needAgreement = channel === "VIVO" || channel === "OPPO" || channel === "IOS" || channel === "MoMoYu" || channel === "tongyong";
        if (needAgreement) {
            if (cc.sys.localStorage.getItem("tongYiXieYi") == null) {
                if (this.XieYiNode) {
                    this.XieYiNode.active = true;
                }
                return;
            }
            this.hotUpdateRun = true;
            return;
        }

        this.scheduleOnce(() => {
            this.hotUpdateRun = true;
        }, 0.5);
    }

    loadSubpackage(...args: any[]) {
        for (let i = 0; i < this.loadSubList.length; i++) {
            cc.assetManager.loadBundle(this.loadSubList[i], (err) => {
                if (err) {
                    console.log(this.loadSubList[i] + "加载失败 err:", err);
                    return;
                }
                this.addSubpackage();
            });
        }
    }

    addSubpackage(...args: any[]) {
        this.loadNum++;
        if (this.loadNum >= this.loadSubList.length) {
            this.hotUpdateRun = true;
        }
    }

    androidEvent(...args: any[]) {
        if (!cc.sys.isNative) {
            return;
        }

        if (cc.sys.os == cc.sys.OS_ANDROID) {
            AndroidApi.get().loadAdConfig();
        } else if (cc.sys.os == cc.sys.OS_IOS) {
            IosApi.get().loadAdConfig();
        }

        cc.game.on("showMask", () => {
            console.log("接收显示mask");
            if (window.MaskNode) {
                return;
            }
            cc.resources.load("prefab/prefabPool/common/Mask", cc.Prefab, (err, prefab) => {
                if (err) {
                    console.log("mask加载失败 err:" + err);
                    return;
                }
                const maskNode = cc.instantiate(prefab);
                maskNode.parent = cc.find("Canvas");
                window.MaskNode = maskNode;
            });
        });

        cc.game.on("hideMask", () => {
            console.log("接收隐藏mask");
            if (window.MaskNode) {
                window.MaskNode.destroy();
                window.MaskNode = null;
            }
        });

        cc.game.on("showShiMing", () => {
            console.log("接收 showShiMing");
            this.scheduleOnce(() => {
                if (this.ShiMingNode) {
                    this.ShiMingNode.active = true;
                }
            }, 0.5);
        });

        cc.game.on("shiMingComplete", () => {
            this.hotUpdateRun = true;
            this.cehckHotUpdate();
        });

        cc.game.on("hotUpdateComplete", () => {
            if (cc.sys.localStorage.getItem("tongYiXieYi") != null) {
                this.startGame();
            }
        });

        cc.game.on("needHotUpdate", () => {
            console.log("监听到需要热");
            this.isShowHotUpdate = true;
        });

        cc.game.on("tip", () => {});
    }

    startGame(...args: any[]) {
        this.runScene();
        this.sendJavaInitAndroidAd();
    }

    sendJavaInitAndroidAd(...args: any[]) {
        if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
            jsb.reflection.callStaticMethod(AndroidApi.get().javaUrl, "initAd", "()V");
            return;
        }
        if (cc.sys.isNative && cc.sys.os == cc.sys.OS_IOS) {
            (jsb.reflection.callStaticMethod as any)(IosApi.get().ocUrl, "initAd");
        }
    }

    runScene(...args: any[]) {
        cc.director.loadScene("helloworld");
    }

    cehckHotUpdate(...args: any[]) {
        console.log("cehckHotUpdate :", this.isShowHotUpdate);
        this.hotUpdateRun = false;

        if (this.isShowHotUpdate) {
            if (this.hotUpdateBg) {
                this.hotUpdateBg.active = true;
            }
            if (this.hotUpdateView1) {
                this.hotUpdateView1.active = true;
            }
            return;
        }

        this.startGame();
    }

    update(...args: any[]) {
        if (!this.hotUpdateRun) {
            return;
        }
        if (this.hotUpdateNum === 10) {
            this.hotUpdateNum = 0;
            this.cehckHotUpdate();
            return;
        }
        this.hotUpdateNum++;
    }

}
