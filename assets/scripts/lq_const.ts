import * as cc from "cc";
/**
 * lq 框架常量集合：所有 LQXxx 枚举与常量类。
 *
 * 原版本是一连串自执行函数模式（IIFE）+ `enum` 兼容写法，这里统一改写为 TS enum / class，
 * 方便其他模块按需 import 使用，并能保留正反双向键值映射（带数字 key 的 enum）。
 */

export enum LQRecordStatus {
    Idle = 0,
    Start = 1,
    Pause = 2,
}

export enum LQBulletEmitterStatus {
    Idle = 0,
    Start = 1,
    End = 2,
}

export enum LQCollideShape {
    Rect = 1,
    Circle = 2,
    Polygon = 3,
}

export enum LQFollowTargetMode {
    Always = 0,
    Once = 1,
    Pass = 2,
}

export enum LQCollideStatus {
    Idle = 0,
    Live = 1,
}

export enum LQEasing {
    BackIn = "backIn",
    BackOut = "backOut",
    quadIn = "quadIn",
    quadOut = "quadOut",
    quadInOut = "quadInOut",
    cubicIn = "cubicIn",
    expoOut = "expoOut",
}

export enum LQHttpRequestType {
    Get = "get",
    Post = "post",
}

export enum LQHttpDataType {
    Text = 0,
    Binary = 1,
}

export enum LQPlatformType {
    unknown = "未知平台",
    all = "全平台",
    wx = "微信",
    tt = "字节跳动",
    oppo = "oppo",
    vivo = "vivo",
    qq = "qq",
    baidu = "百度",
    kwaigame = "快手",
    android = "安卓",
    ios = "苹果",
    browser = "浏览器",
}

export enum LQByteDanceType {
    tt = "头条",
    tt_lite = "头条极速版",
    douyin = "抖音",
    douyin_lite = "抖音极速版",
    ppx = "皮皮虾",
    devtools = "字节开发工具",
}

export enum LQAnalysisTag {
    VideoComplete = "video_complete",
    VideoBegin = "video_begin",
    VideoInterrupt = "video_interrupt",
    InterstitialShow = "interstitial_show",
    BannerShow = "banner_show",
    ExportShow = "export_show",
    NativeShow = "native_show",
    // 注意：原版这里也写成 "native_show"，疑似笔误但保持兼容。
    NativeClick = "native_show",
}

export enum LQCallBase {
    InitSdk = 0,
    KeepScreenOn = 1,
    Vibrate = 2,
    GetVersionCode = 3,
    GetVersionName = 4,
    OpenUrl = 5,
    DeleteDir = 6,
    DeleteFile = 7,
}

export enum LQCallAd {
    ShowBanner = 0,
    HideBanner = 1,
    ShowVideo = 2,
    ShowInterstitial = 3,
    ShowNative = 4,
    CacheAd = 5,
}

export enum LQAdErrStr {
    Unsupported = "不支持",
    NoParameters = "没有配置参数",
    NoAD = "暂无广告",
    VersionOld = "版本过低",
    VideoInterrupt = "中断播放",
    InstanceErr = "实例为空",
    AlreadyExist = "已经存在",
    IntervalTooShort = "间隔太短",
}

export enum LQLevelStatus {
    Begin = 0,
    Failed = 1,
    Complete = 2,
}

export enum LQOperateType {
    ClickNode = 0,
    ClickScreen = 1,
    Move = 2,
    Null = 3,
}

/** 框架内通用常量，主要是一些向量预定义。 */
export class LQConst {
    static readonly VEC_ZERO: cc.Vec2 = cc.Vec2.ZERO;
}
