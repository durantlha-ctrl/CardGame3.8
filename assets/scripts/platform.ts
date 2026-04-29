import * as cc from "cc";
/**
 * 平台标识枚举与平台元数据。
 *
 * `platform` 是 Platform 单例实例，运行时的当前平台、配置参数挂在它上面。
 * 注意：枚举顺序不要随便调整，序号被外部数据沿用。
 */
export enum platform_type {
    is_tt = 0,
    is_233_lianyun = 1,
    is_233_mailiang = 2,
    is_vivo = 3,
    is_taptap = 4,
    is_topon = 5,
    is_xiaomi = 6,
    is_native = 7,
}

/** 平台相关动态参数（广告间隔、返回触发广告等）。 */
export class platform_data {
    fanhui_time: number = 0;
    fanhui_AD: number = 0;
    quanpingshiping_to_jilishiping: number = 5;
    first_time_quanpingshiping_AD: number = 0;
    interval_time_quanpingshiping_AD: number = 0;
    chaping_AD: number = 0;
}

class Platform {
    private static _instace: Platform | null = null;

    now_platform: platform_type = platform_type.is_tt;
    rank_channel: string = "";
    data: platform_data = new platform_data();

    static get Instance(): Platform {
        if (!Platform._instace) {
            Platform._instace = new Platform();
        }
        return Platform._instace;
    }
}

export const platform: Platform = Platform.Instance;
