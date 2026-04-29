import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import VideoEvent from "./videoEvent";
import BannerEvent from "./bannerEvent";
import InterstitialEvent from "./interstitialEvent";
import ShareEvent from "./shareEvent";
import CreateVideo from "./createVideo";
import VideoEventKs from "./videoEvent_ks";
import CreateVideoKs from "./createVideo_ks";
import { KEY } from "./KEY";
import { _EventTargetMager } from "./EventTargetMager";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";
import GameBox from "./4399GameBox";

/**
 * 广告/分享/录屏跨平台聚合层。
 *
 * 依据当前 host（tt / kwaigame / gamebox / h5api / native）选择对应的实现实例，
 * 并暴露统一的 showAdVideo / showBanner / showInterstitalAd / onShare 等接口。
 *
 * 末尾还会把若干 helper 挂到 window 上（_pl_fun / showTip / showMask 等），
 * 以便非 ts 模块（编辑器面板、原生回调）能直接调用。
 */
export default class platfrom_fun {
    private static instance: platfrom_fun | null = null;
    private inited: boolean = false;

    channel: string = "";
    appNames: string[] = ["Douyin", "Toutiao", "news_article_lite"];
    appName: string | null = null;
    classSchedulCom: any = null;

    systemIfon: any = null;
    screenIfon: any = null;

    ad_videoEvent: any = null;
    createVideoEvent: any = null;
    ad_bannerEvent: BannerEvent | null = null;
    ad_interstitial: InterstitialEvent | null = null;
    shareEvent: ShareEvent | null = null;

    static getInstance(): platfrom_fun {
        if (!platfrom_fun.instance) {
            platfrom_fun.instance = new platfrom_fun();
        }
        return platfrom_fun.instance;
    }

    init(): void {
        if (this.inited) {
            return;
        }
        let videoAdId = "1ffklcjd18ge5djn9g";
        let bannerAdIds: string[] = ["de8h6ka30jn7l77g0n"];
        let interstitialAdId = "rtdd7q9pce3gfk3j20";

        console.log("hhhhh");

        if (window.tt) {
            console.log("11111");
            this.systemIfon = tt.getSystemInfoSync();
            this.screenIfon = tt.getLaunchOptionsSync();
            this.ad_videoEvent = new VideoEvent();
            this.createVideoEvent = new CreateVideo();
            if (this.systemIfon) {
                this.appName = this.systemIfon.appName;
            }
        } else if (window.kwaigame) {
            console.log("2222222");
            kwaigame.readyGo();
            videoAdId = "2300002931_01";
            bannerAdIds = [""];
            interstitialAdId = "2300002931_02";
            this.ad_videoEvent = new VideoEventKs();
            this.createVideoEvent = new CreateVideoKs();
        } else if (window.gamebox) {
            GameBox.get().init();
            window.gamebox.login({
                success: (e: any) => {
                    if (e.code) {
                        console.log("登录成功" + e);
                    } else {
                        console.log("登录失败！" + e.errMsg);
                    }
                },
            });
            this.ad_videoEvent = new VideoEvent();
            this.createVideoEvent = new CreateVideo();
        } else {
            this.ad_videoEvent = new VideoEvent();
            this.createVideoEvent = new CreateVideo();
        }

        this.ad_videoEvent.init(videoAdId);
        this.ad_bannerEvent = new BannerEvent();
        this.ad_bannerEvent.init(bannerAdIds);
        this.ad_interstitial = new InterstitialEvent();
        this.ad_interstitial.init(interstitialAdId);
        this.shareEvent = new ShareEvent();
        this.shareEvent.init();
        this.createVideoEvent.init();
        this.inited = true;

        _EventTargetMager.emit("loadingRes");
    }

    loadViedeo(): void {
        if (!this.inited || !this.ad_videoEvent) {
            this.init();
        }
        if (this.ad_videoEvent && typeof this.ad_videoEvent.loadViedeo === "function") {
            this.ad_videoEvent.loadViedeo();
        }
    }

    add_reportAnalytics(eventName: string, key?: string, value?: any): void {
        if (!window.tt) {
            return;
        }
        if (!tt.reportAnalytics) {
            return;
        }
        if (!value) {
            value = eventName;
        }
        const params: any = {};
        if (key) {
            params[key] = value;
        } else {
            key = eventName;
        }
        tt.reportAnalytics(eventName, params);
    }

    getTime(currentTime: number): Promise<number> {
        return new Promise<number>((resolve) => {
            if (currentTime) {
                resolve(currentTime);
                return;
            }
            cc.assetManager.loadRemote("", (err: any, asset: any) => {
                console.log(err, asset);
                if (err) {
                    console.log("---------获取服务器时间失败！");
                    currentTime = new Date().getTime();
                } else if (asset) {
                    const sys2 = new Date(JSON.parse(asset._$nativeAsset).sysTime2).getTime();
                    console.log("---------获取服务器时间成功！", sys2);
                    currentTime = sys2;
                }
                resolve(currentTime);
            });
        });
    }

    showAdVideo(success?: () => void, fail?: () => void, autoPlayFlag: boolean = false): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showVideoAd(success, fail);
            return;
        }
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showVideoAd(success, fail);
            return;
        }
        if (window.hasOwnProperty("gamebox")) {
            GameBox.get().showVideoAd(success, true, fail);
            return;
        }
        if (window.hasOwnProperty("h5api")) {
            console.log("4399 h5");
            const onAdEvent = (resp: { code: number; message: string }) => {
                console.log("代码:" + resp.code + ",消息:" + resp.message);
                if (resp.code === 10000) {
                    console.log("开始播放");
                    cc.director.pause();
                } else if (resp.code === 10001) {
                    console.log("播放结束");
                    cc.director.resume();
                    if (success) success();
                } else {
                    console.log("广告异常");
                    cc.director.resume();
                    if (fail) fail();
                }
            };
            window.h5api.canPlayAd((info: { canPlayAd: boolean; remain: number }) => {
                console.log("是否可播放广告", info.canPlayAd, "剩余次数", info.remain);
                window.h5api.playAd(onAdEvent);
            });
            return;
        }

        this.ad_videoEvent.autoAgainPlayTimes = 0;
        this.ad_videoEvent.autoPlayFlag = autoPlayFlag;
        this.ad_videoEvent.successCb = success;
        this.ad_videoEvent.failCb = fail;
        this.ad_videoEvent.startVideoAd(success, fail);
    }

    showBanner(mode: number = 2): void {
        this.ad_bannerEvent.isShowBanner = true;
        if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
            this.ad_bannerEvent.showBannerAd(mode);
        }
    }

    updateBanner(): void {
        if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
            this.ad_bannerEvent.showBannerAd(4);
        }
    }

    hideBanner(): void {
        this.ad_bannerEvent.isShowBanner = false;
        if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
            (this.ad_bannerEvent as any).showBannerAd();
        }
    }

    showInterstitalAd(useFullVideo?: boolean): void {
        if (window.gamebox) {
            GameBox.get().showInterstitialAd();
            return;
        }
        if (useFullVideo) {
            if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
                console.log("显示全屏视频类型");
                AndroidApi.get().showInterstitialAd2();
                return;
            }
            if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
                console.log("ios显示全屏视频类型");
                setTimeout(() => {}, 500);
                return;
            }
            return;
        }
        this.ad_interstitial.showAd();
    }

    startCreateVideo(): void {
        console.log("开始录制");
        this.createVideoEvent.startCreate();
    }

    stopCreateVideo(): void {
        console.log("结束录制");
        this.createVideoEvent.stopCreate();
    }

    onShare(): void {
        this.shareEvent.onShare();
    }

    onShareVideo(callback: (success: boolean) => void): void {
        if (!window.tt && !window.kwaigame) {
            callback(true);
            return;
        }
        this.createVideoEvent.onShareVideo(callback);
    }

    openAwemeUserProfile(callback: (status: number) => void): void {
        if (this.appName !== this.appNames[0]) {
            callback(3);
            return;
        }
        if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
            tt.openAwemeUserProfile({
                success: (res: any) => {
                    if (res.hasFollowed && callback) {
                        callback(1);
                    }
                },
                fail: (err: any) => {
                    console.log(err);
                },
            });
        } else if (callback) {
            callback(1);
        }
    }
}

window._pl_fun = platfrom_fun;
window.showTip = function (msg: string): void {
    console.log("text:", msg);
    _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, { str: msg });
};
window.showMask = function (): void {
    cc.game.emit("showMask");
};
window.hideMask = function (): void {
    cc.game.emit("hideMask");
};
window.exitGame = function (): void {
    cc.game.end();
};
window.runGame = function (): void {
    cc.game.emit("runGame");
};
