import * as cc from "cc";
import { LQPlatformType, LQByteDanceType } from "./lq_const";

/**
 * 平台检测工具（来自 lq 框架）。
 *
 * - init() 通过全局对象（qq / swan / tt / qg / wx / jsb / cc.sys）判定当前运行平台；
 * - 头条系（tt）会进一步细分头条 / 抖音 / 极速版 / PPX / devtools。
 * - 模块加载时会自动调用 init() 并 console.log 当前平台。
 */
export class LQPlatformUtil {
    static platform_type: LQPlatformType | number = 0;
    static byte_dance_type: LQByteDanceType | number = 0;

    static init(): void {
        if (typeof qq !== "undefined") {
            LQPlatformUtil.platform_type = LQPlatformType.qq;
        } else if (typeof swan !== "undefined") {
            LQPlatformUtil.platform_type = LQPlatformType.baidu;
        } else if (typeof tt !== "undefined") {
            LQPlatformUtil.platform_type = LQPlatformType.tt;
            switch (tt.getSystemInfoSync().appName) {
                case "Toutiao":
                    LQPlatformUtil.byte_dance_type = LQByteDanceType.tt;
                    break;
                case "news_article_lite":
                    LQPlatformUtil.byte_dance_type = LQByteDanceType.tt_lite;
                    break;
                case "Douyin":
                    LQPlatformUtil.byte_dance_type = LQByteDanceType.douyin;
                    break;
                case "douyin_lite":
                    LQPlatformUtil.byte_dance_type = LQByteDanceType.douyin_lite;
                    break;
                case "PPX":
                    LQPlatformUtil.byte_dance_type = LQByteDanceType.ppx;
                    break;
                case "devtools":
                    LQPlatformUtil.byte_dance_type = LQByteDanceType.devtools;
                    break;
            }
        } else if (typeof qg !== "undefined") {
            LQPlatformUtil.platform_type = qg.getBattle
                ? LQPlatformType.oppo
                : LQPlatformType.vivo;
        } else if (typeof wx !== "undefined") {
            LQPlatformUtil.platform_type = LQPlatformType.wx;
        } else if (typeof jsb !== "undefined") {
            if (cc.sys.os === cc.sys.OS_ANDROID) {
                LQPlatformUtil.platform_type = LQPlatformType.android;
            } else if (cc.sys.os === cc.sys.OS_IOS) {
                LQPlatformUtil.platform_type = LQPlatformType.ios;
            } else {
                LQPlatformUtil.platform_type = LQPlatformType.unknown;
            }
        } else if (cc.sys.isBrowser) {
            LQPlatformUtil.platform_type = LQPlatformType.browser;
        }
    }

    static get_platform(): LQPlatformType | number {
        return LQPlatformUtil.platform_type;
    }

    static get_byte_dance(): LQByteDanceType | number {
        return LQPlatformUtil.byte_dance_type;
    }

    private static get _type(): LQPlatformType {
        return LQPlatformUtil.platform_type as LQPlatformType;
    }

    static is_wx(): boolean {
        return LQPlatformUtil._type === LQPlatformType.wx;
    }
    static is_tt(): boolean {
        return LQPlatformUtil._type === LQPlatformType.tt;
    }
    static is_oppo(): boolean {
        return LQPlatformUtil._type === LQPlatformType.oppo;
    }
    static is_vivo(): boolean {
        return LQPlatformUtil._type === LQPlatformType.vivo;
    }
    static is_ov(): boolean {
        return (
            LQPlatformUtil._type === LQPlatformType.oppo ||
            LQPlatformUtil._type === LQPlatformType.vivo
        );
    }
    static is_browser(): boolean {
        return LQPlatformUtil._type === LQPlatformType.browser;
    }
    static is_android(): boolean {
        return LQPlatformUtil._type === LQPlatformType.android;
    }
    static is_ios(): boolean {
        return LQPlatformUtil._type === LQPlatformType.ios;
    }
    static is_native(): boolean {
        return (
            LQPlatformUtil._type === LQPlatformType.android ||
            LQPlatformUtil._type === LQPlatformType.ios
        );
    }
    static is_qq(): boolean {
        return LQPlatformUtil._type === LQPlatformType.qq;
    }
    static is_baidu(): boolean {
        return LQPlatformUtil._type === LQPlatformType.baidu;
    }
    static is_kwaigame(): boolean {
        return LQPlatformUtil._type === LQPlatformType.kwaigame;
    }
}

LQPlatformUtil.init();
if (LQPlatformUtil.is_tt()) {
    console.log("---------当前平台:" + LQPlatformUtil.get_byte_dance());
} else {
    console.log("---------当前平台:" + LQPlatformUtil.get_platform());
}
