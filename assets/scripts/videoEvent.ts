// @ts-nocheck
import * as cc from "cc";
import { KEY } from "./KEY";
import { as_util } from "./as_util";
import { _gameStateData } from "./gameDataManager";
import { _poolNodeMager } from "./poolNodeMager";

/**
 * 激励视频广告事件封装。
 *
 * 自动重试一次：videoAd.onClose 时若 isEnded=false 且 autoPlayFlag=true，
 * 会再调用一次 startVideoAd，避免一次失败让用户拿不到奖励。
 */
class VideoEvent {
    videoAd: any = undefined;
    successCb: (() => void) | undefined = undefined;
    failCb: (() => void) | undefined = undefined;
    videoLoad: boolean = false;
    autoAgainPlayTimes: number = 0;
    autoPlayFlag: boolean = false;
    adId: string = "";
    isDisable: boolean = false;
    idDebug: boolean = false;

    init(adId: string): void {
        this.adId = adId;
        this.onInitVedio();
    }

    loadViedeo(): void {
        if (!window.tt) {
            return;
        }
        console.log("预加载广告");
        this.videoAd
            .load()
            .then(() => {
                console.log("手动加载成功");
                this.videoLoad = true;
            })
            .catch((err: any) => {
                console.log("广告组件出现问题", err);
                this.videoAd.load().then(() => {
                    console.log("手动加载成功");
                    this.videoLoad = true;
                });
            });
    }

    version(): string {
        return tt.env.VERSION || "preview";
    }

    onInitVedio(): void {
        if (!window.tt || !tt.createRewardedVideoAd) {
            return;
        }

        this.videoAd = tt.createRewardedVideoAd({ adUnitId: this.adId });

        this.videoAd.onLoad(() => {
            this.videoLoad = true;
            console.log("---------------window.globalData.comFunVideo 加载成功!");
        });

        this.videoAd.onError((err: any) => {
            this.videoLoad = false;
            console.log("---------------window.globalData.comFunVideo 加载失败!", err);
        });

        this.videoAd.onClose((closeRes: { isEnded: boolean }) => {
            this.videoAd
                .load()
                .then(() => {
                    console.log("手动加载成功");
                    this.videoLoad = true;
                })
                .catch((err: any) => {
                    console.log("广告组件出现问题", err);
                    this.videoAd.load().then(() => {
                        this.videoLoad = true;
                        console.log("手动加载成功");
                    });
                });

            if (closeRes.isEnded) {
                if (this.successCb) {
                    this.successCb();
                }
                if (this.autoAgainPlayTimes === 0 && this.autoPlayFlag) {
                    this.autoAgainPlayTimes++;
                    this.successCb = undefined;
                    this.failCb = undefined;
                    this.startVideoAd();
                }
            } else if (this.autoPlayFlag && this.autoAgainPlayTimes === 0) {
                this.autoAgainPlayTimes++;
                this.startVideoAd();
            } else {
                if (this.failCb) {
                    this.failCb();
                }
                _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
                    str: "观看完整视频才能获得奖励",
                });
                this.successCb = undefined;
                this.failCb = undefined;
            }
        });
    }

    startVideoAd(success?: () => void, fail?: () => void): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            console.log("显示激励视频");
            jsb.reflection.callStaticMethod(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "callShowAd",
                "(I)V",
                4
            );
            return;
        }

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            console.log("ios显示激励视频");
            (jsb.reflection.callStaticMethod as any)(as_util.iosClassPath, "callShowAd:", 4);
            return;
        }

        if (window.tt) {
            if (!_gameStateData.is_video) {
                _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
                    str: "广告获取失败!",
                });
                return;
            }
            if (!tt.createRewardedVideoAd || this.version() === "preview") {
                if (this.successCb) this.successCb();
                return;
            }
            if (this.idDebug) {
                if (this.successCb) this.successCb();
                return;
            }
            if (this.videoLoad) {
                this.videoAd.show();
                return;
            }
            if (!this.autoPlayFlag) {
                _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
                    str: "广告获取失败,请重试",
                });
            }
            this.videoAd
                .load()
                .then(() => {
                    console.log("手动加载成功");
                    this.videoLoad = true;
                    if (this.autoPlayFlag) {
                        return this.videoAd.show();
                    }
                })
                .catch((err: any) => {
                    console.log("广告组件出现问题", err);
                    this.videoAd.load().then(() => {
                        console.log("手动加载成功");
                        this.videoLoad = true;
                        if (this.autoPlayFlag) {
                            return this.videoAd.show();
                        }
                    });
                });
        } else if (this.successCb) {
            this.successCb();
        }
    }
}

export default VideoEvent;
