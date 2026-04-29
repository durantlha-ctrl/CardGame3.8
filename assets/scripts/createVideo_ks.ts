import * as cc from "cc";
import { KEY } from "./KEY";
import { _poolNodeMager } from "./poolNodeMager";

/**
 * 快手小游戏的录屏与分享。
 * 仅在 window.kwaigame 存在时使用；start/stop 之间不少于 4 秒才会真正发布。
 */
export default class createVideo_ks {
    manager: any = undefined;
    videoPath: any = undefined;
    isCreateVing: any = undefined;
    startCreateVideoTime: number | undefined = undefined;
    endCreateVideoTime: number | undefined = undefined;

    initManager: () => void = (): void => {
        this.manager = kwaigame.getGameRecorder();

        this.manager.on("start", () => {
            console.log("-------------开始录屏------------");
            this.startCreateVideoTime = Number(new Date().getTime().toString());
            this.videoPath = undefined;
        });

        this.manager.on("stop", (info: { videoID: any }) => {
            this.endCreateVideoTime = Number(new Date().getTime().toString());
            if (this.endCreateVideoTime - (this.startCreateVideoTime || 0) > 4000) {
                this.videoPath = info.videoID;
                console.log("-------------结束录屏------------", info.videoID);
            } else {
                console.log("-------------视频录制时间过短！------------");
            }
        });
    };

    startCreate: () => void = (): void => {
        if (!this.manager) {
            return;
        }
        if (!this.isCreateVing) {
            this.isCreateVing = true;
            this.manager.start();
        }
    };

    stopCreate: () => void = (): void => {
        if (!this.manager) {
            return;
        }
        this.isCreateVing = false;
        this.manager.stop();
    };

    onShareVideo: (callback: (success: boolean) => void) => void = (callback): void => {
        if (this.videoPath == null) {
            _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
                str: "暂无可分享的录屏!",
            });
            callback(true);
            return;
        }

        this.manager.publishVideo({
            video: this.videoPath,
            callback: (err: any) => {
                if (err) {
                    console.log("发布录屏失败： " + JSON.stringify(err));
                    if (callback) callback(false);
                } else {
                    console.log("发布录屏成功");
                    if (callback) callback(true);
                }
            },
        });
    };

    init(): void {
        this.initManager();
    }
}
