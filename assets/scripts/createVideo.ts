import * as cc from "cc";
import { KEY } from "./KEY";
import { _poolNodeMager } from "./poolNodeMager";

/**
 * 字节小游戏录屏与分享封装。
 *
 * 录屏 < 4 秒会被丢弃；调用 onShareVideo 时若没有录屏会弹 tipNode 提示。
 */
class CreateVideo {
    manager: any = undefined;
    videoPath: string | undefined = undefined;
    isCreateVing: boolean = false;
    startCreateVideoTime: number = 0;
    endCreateVideoTime: number = 0;

    init(): void {
        this.initManager();
    }

    initManager(): void {
        if (cc.sys.platform !== cc.sys.BYTEDANCE_GAME || !tt.getGameRecorderManager) {
            return;
        }
        this.manager = tt.getGameRecorderManager();

        this.manager.onStart(() => {
            console.log("-------------开始录屏------------");
            this.startCreateVideoTime = Date.now();
            this.videoPath = undefined;
        });

        this.manager.onStop((res: { videoPath: string }) => {
            this.endCreateVideoTime = Date.now();
            if (this.endCreateVideoTime - this.startCreateVideoTime > 4000) {
                this.videoPath = res.videoPath;
                console.log("-------------结束录屏------------", res.videoPath);
            }
        });
    }

    startCreate(): void {
        if (cc.sys.platform !== cc.sys.BYTEDANCE_GAME || !this.manager) {
            return;
        }
        if (this.isCreateVing) {
            return;
        }
        this.isCreateVing = true;
        this.manager.start({ duration: 200 });
    }

    stopCreate(): void {
        if (cc.sys.platform !== cc.sys.BYTEDANCE_GAME || !this.manager) {
            return;
        }
        this.isCreateVing = false;
        this.manager.stop();
    }

    onShareVideo(callback: (success: boolean) => void): void {
        if (this.videoPath == null) {
            _poolNodeMager.getPoolNode(KEY.poolName.tipNode, cc.find("Canvas"), true, {
                str: "暂无录屏可分享!",
            });
            callback(false);
            return;
        }

        tt.shareAppMessage({
            channel: "video",
            title: "堆叠大陆",
            desc: "来试试你能生存多少天!",
            imageUrl: "",
            templateId: "",
            query: "",
            extra: {
                videoPath: this.videoPath,
                videoTopics: ["堆叠大陆"],
                hashtag_list: ["堆叠大陆"],
                video_title: "来试试你能生存多少天!",
            },
            success: () => {
                console.log("分享视频成功");
                if (callback) {
                    callback(true);
                }
            },
            fail: () => {
                console.log("分享视频失败");
                if (callback) {
                    callback(false);
                }
            },
        });
    }
}

export default CreateVideo;
