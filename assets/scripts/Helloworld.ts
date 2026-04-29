import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { UserDataManger } from "./gameDataManager";
import { commonTool } from "./commonFunction";
import platfrom_fun from "./platfrom_fun";
import { LQCollideSystem } from "./lq_collide_system";
import AndroidApi from "./AndroidApi";
import { _poolNodeMager } from "./poolNodeMager";
import { KEY } from "./KEY";
import { _EventTargetMager } from "./EventTargetMager";

@ccclass
export default class Helloworld extends cc.Component {
    timeFlag = 0;
    _resCount = 2;
    _finishCount = 0;
    is_game = false;

    onLoad() {
        commonTool.fit_number();

        if (window.kwaigame) {
            kwaigame.readyGo();
        }

        UserDataManger.getInstace();
        _EventTargetMager.on("loadingRes", this.loadingEnd, this);
        _EventTargetMager.on("runMainScene", this.runMainScene, this);

        this._resCount = 1;
        platfrom_fun.getInstance().init();
        console.log("进入游戏掐蓝帆");

        LQCollideSystem.is_enable = true;

        const collisionManager = cc.director.getCollisionManager();
        collisionManager.enabled = true;
        collisionManager.enabledDebugDraw = true;
    }

    runScene() {
        cc.assetManager.loadBundle("resources", (resourcesError: Error) => {
            if (resourcesError) {
                console.error("----------远程加载resources文件夹资源失败:", resourcesError);
            }

            cc.assetManager.loadBundle("res", (resError: Error) => {
                if (resError) {
                    console.error("----------加载res文件夹资源失败:", resError);
                }

                _EventTargetMager.emit("runMainScene");
            });
        });
    }

    loadingEnd() {
        this._finishCount += 1;

        if (this._finishCount !== this._resCount) {
            return;
        }

        this._finishCount = 0;
        this.is_game = true;
        this.runScene();
    }

    runMainScene() {
        if (window.tt) {
            const updateManager = tt.getUpdateManager();
            updateManager.onUpdateReady(() => {
                tt.showModal({
                    title: "更新提示",
                    content: "新版本已经准备好，是否重启小游戏？",
                    success: (res: any) => {
                        if (res.confirm) {
                            updateManager.applyUpdate();
                        }
                    },
                });
            });

            updateManager.onUpdateFailed((error: any) => {
                console.log("版本下载失败原因", error);
                tt.showToast({
                    title: "新版本下载失败，请稍后再试",
                    icon: "none",
                });
            });
        }

        cc.director.loadScene("mainScene", () => {
            const channel = AndroidApi.get().sendJavaGetChannel();
            if (channel === "VIVO" || channel === "OPPO") {
                _poolNodeMager.getPoolNode(KEY.poolName.notice_panel);
            }
        });
    }

}
