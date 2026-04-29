// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 热更新组件（基于 jsb.AssetsManager，仅原生平台生效）。
 *
 * 启动时检查本地 manifest，与远端比较；如果有新版则下载差量资源，
 * 完成后注入新的 search paths 并重启。
 *
 * 使用约定：
 * - manifestUrl 必须指向项目里的 project.manifest 文件；
 * - 通过 cc.game.emit("hotUpdateComplete", ...) 通知外层"热更结束"；
 * - 通过 cc.game.emit("needHotUpdate") 通知外层"发现新版"。
 */
@ccclass
export default class HotUpdate extends cc.Component {
    @property(cc.Asset)
    manifestUrl: cc.Asset = null;

    @property(cc.Label)
    info: cc.Label = null;

    @property(cc.Sprite)
    byteProgress: cc.Sprite = null;

    @property(cc.Node)
    hotUpdateBg: cc.Node = null;

    @property(cc.Node)
    view1: cc.Node = null;

    @property(cc.Node)
    view2: cc.Node = null;

    private _updating: boolean = false;
    private _canRetry: boolean = false;
    private _storagePath: string = "";
    private lastValue: number = 0;
    private _am: any = null;
    private _updateListener: any = null;
    private versionCompareHandle: ((a: string, b: string) => number) | null = null;

    /** 检查是否需要更新。 */
    checkCb(event: any): void {
        cc.log("Code: " + event.getEventCode());
        cc.log("this.info:", this.info);

        let finished = false;
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                this.info.string = "没有找到本地清单文件，跳过了热更新。";
                console.log("没有找到本地清单文件，跳过了热更新。");
                finished = true;
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                this.info.string = "未能下载清单文件，跳过热更新。";
                console.log("未能下载清单文件，跳过热更新。");
                finished = true;
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                this.info.string = "已经是最新的版本。";
                console.log("已经是最新的版本。");
                finished = true;
                break;
            case jsb.EventAssetsManager.NEW_VERSION_FOUND:
                this.info.string = "找到新版本，正在更新资源。";
                console.log("找到新版本，正在更新资源。");
                cc.game.emit("needHotUpdate");
                break;
            default:
                return;
        }

        if (finished) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            this._updating = false;
            cc.game.emit("hotUpdateComplete", true);
        }
    }

    getPercent(downloaded: number, total: number): string {
        return Math.round((downloaded / total) * 100) / 100 + "%";
    }

    /** 资源下载进度回调。 */
    updateCb(event: any): void {
        let updateFinished = false;
        let failed = false;
        let downloadedMB: number | null = null;
        let totalMB: number | null = null;

        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                this.info.string = "未找到本地清单文件，跳过了热更新";
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_PROGRESSION:
                if (!downloadedMB) {
                    downloadedMB = event.getDownloadedBytes() / 1048576;
                    totalMB = event.getTotalBytes() / 1048576;
                }
                this.info.string = "正在更新资源" + downloadedMB.toFixed(2) + "MB/" + totalMB.toFixed(2) + "MB。";
                this.byteProgress.fillRange = event.getPercent();
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                this.info.string = "未能下载清单文件，跳过热更新";
                console.log("未能下载清单文件，跳过热更新");
                failed = true;
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                this.info.string = "已更新到最新远程版本";
                console.log("已更新到最新远程版本");
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FINISHED:
                this.info.string = "更新完成";
                console.log("更新完成");
                updateFinished = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FAILED:
                this.info.string = "更新失败";
                console.log("更新失败");
                this._updating = false;
                this._canRetry = true;
                break;
            case jsb.EventAssetsManager.ERROR_UPDATING:
                this.info.string = "资源更新错误";
                console.log("资源更新错误");
                break;
            case jsb.EventAssetsManager.ERROR_DECOMPRESS:
                this.info.string = "解压文件错误";
                console.log("解压文件错误");
                break;
        }

        if (failed) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            this._updating = false;
        }

        if (updateFinished) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            const searchPaths = jsb.fileUtils.getSearchPaths();
            const newPaths = this._am.getLocalManifest().getSearchPaths();
            Array.prototype.unshift.apply(searchPaths, newPaths);
            cc.sys.localStorage.setItem("HotUpdateSearchPaths", JSON.stringify(searchPaths));
            jsb.fileUtils.setSearchPaths(searchPaths);
            cc.game.restart();
            console.log("热更完成");
        }
    }

    retry(): void {
        if (!this._updating && this._canRetry) {
            this._canRetry = false;
            this.info.string = "Retry failed Assets...";
            this._am.downloadFailedAssets();
        }
    }

    checkUpdate(): void {
        if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
            let url: string = (this.manifestUrl as any).nativeUrl;
            if (cc.loader.md5Pipe) {
                url = (cc.loader.md5Pipe as any).transformURL(url);
            }
            this._am.loadLocalManifest(url);
        }

        if (this._am.getLocalManifest() && this._am.getLocalManifest().isLoaded()) {
            console.log("检测热更");
            this._am.setEventCallback(this.checkCb.bind(this));
            this._am.checkUpdate();
        } else {
            this.info.string = "检查更新,加载本地清单失败";
        }
    }

    hotUpdate(): void {
        console.log("点击开始");
        if (this._am && !this._updating) {
            this.view1.active = false;
            this.view2.active = true;
            this._am.setEventCallback(this.updateCb.bind(this));
            if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
                let url: string = (this.manifestUrl as any).nativeUrl;
                if (cc.loader.md5Pipe) {
                    url = (cc.loader.md5Pipe as any).transformURL(url);
                }
                this._am.loadLocalManifest(url);
            }
            this._am.update();
            this._updating = true;
        }
    }

    start(): void {
        console.log("update start");
        if (!cc.sys.isNative) {
            console.log("没进热更");
            cc.game.emit("hotUpdateComplete");
            return;
        }

        this._storagePath = (jsb.fileUtils ? jsb.fileUtils.getWritablePath() : "/") + "blackjack-remote-asset";

        this.versionCompareHandle = (versionA: string, versionB: string) => {
            console.log("JS Custom Version Compare: version A is " + versionA + ", version B is " + versionB);
            const partsA = versionA.split(".");
            const partsB = versionB.split(".");
            for (let i = 0; i < partsA.length; ++i) {
                const a = parseInt(partsA[i]);
                const b = parseInt(partsB[i] || "0");
                if (a !== b) {
                    return a - b;
                }
            }
            return partsB.length > partsA.length ? -1 : 0;
        };

        this._am = new jsb.AssetsManager("", this._storagePath, this.versionCompareHandle);
        this._am.setVerifyCallback(() => true);

        if (cc.sys.os === cc.sys.OS_ANDROID) {
            this._am.setMaxConcurrentTask(5);
        }

        (this.byteProgress as any).progress = 0;
        this.checkUpdate();
    }

    onDestroy(): void {
        if (this._updateListener) {
            this._am.setEventCallback(null);
            this._updateListener = null;
        }
    }
}
