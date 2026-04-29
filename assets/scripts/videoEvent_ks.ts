import * as cc from "cc";
import { KEY } from "./KEY";
import { _poolNodeMager } from "./poolNodeMager";

/**
 * 快手小游戏（kwaigame）激励视频封装。
 * 与 videoEvent.ts 类似，但只针对快手平台。
 */
export default class videoEvent_ks {
    videoAd: any = undefined;
    failCb: (() => void) | undefined = undefined;
    successCb: (() => void) | undefined = undefined;
    videoLoad: boolean = false;
    autoAgainPlayTimes: number = 0;
    autoPlayFlag: boolean = false;
    adId: string = "";
    isDisable: boolean = false;
    idDebug: boolean = false;

    /** 创建并绑定 onClose / onReward 回调。 */
    onInitVedio: () => void = (): void => {
        if (window.kwaigame && kwaigame.createRewardedVideoAd) {
            this.videoAd = kwaigame.createRewardedVideoAd({ adUnitId: this.adId });
            if (!this.videoAd) {
                console.log("广告组件出现问题");
                return;
            }

            this.videoAd.onClose((res: { isEnded: boolean }) => {
                if (!(res && res.isEnded)) {
                    _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
                        str: "观看完整视频才能获得奖励",
                    });
                }
            });

            this.videoAd.onReward(() => {
                if (this.successCb) {
                    this.successCb();
                }
                if (this.autoAgainPlayTimes === 0 && this.autoPlayFlag) {
                    this.autoAgainPlayTimes++;
                    this.successCb = undefined;
                    this.failCb = undefined;
                    this.startVideoAd();
                }
            });
        }
    };

    /** 拉起激励视频；带 800ms 防抖。 */
    startVideoAd: () => void = (): void => {
        if (this.isDisable) {
            return;
        }
        this.isDisable = true;
        setTimeout(() => {
            this.isDisable = false;
        }, 800);

        if (window.kwaigame) {
            if (this.videoAd) {
                this.videoAd.show({
                    success: () => {},
                    fail: () => {
                        (this as any).showToast("视频显示失败, 稍后重试", "none");
                    },
                });
            } else if (!this.autoPlayFlag) {
                _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
                    str: "广告获取失败,请重试",
                });
            }
        } else if (this.successCb) {
            this.successCb();
        }
    };

    init(adId: string): void {
        this.adId = adId;
        this.onInitVedio();
    }

    loadViedeo(): void {
    }
}
