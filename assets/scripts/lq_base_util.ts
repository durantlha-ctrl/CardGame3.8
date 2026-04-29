import * as cc from "cc";
import { LQPlatformUtil } from "./lq_platform_util";
import { LQPlatformType } from "./lq_const";

const view = cc.view;

/**
 * lq 框架基础工具集合（数值/版本/时间/safe area/深拷贝）。
 */
export class LQBaseUtil {
    static has_value<T>(arr: T[], target: T): boolean {
        for (let i = 0; i < arr.length; i++) {
            if (arr[i] === target) {
                return true;
            }
        }
        return false;
    }

    static get_value_by_duration(elapsed: number, points: { x: number; y: number }[]): number {
        if (points.length === 0) {
            return 1;
        }
        let pivot = -1;
        for (let i = 1; i < points.length; i++) {
            if (points[i].x > elapsed) {
                pivot = i;
                break;
            }
        }
        if (pivot === -1) {
            return points[points.length - 1].y;
        }
        const prev = pivot - 1;
        return (
            points[prev].y +
            (points[pivot].y - points[prev].y) *
                ((elapsed - points[prev].x) / (points[pivot].x - points[prev].x))
        );
    }

    static number_to_counting(value: number): string {
        if (value < 1e3) return value + "";
        if (value < 1e6) return Math.floor(value / 1e3) + "K";
        if (value < 1e9) return Math.floor(value / 1e6) + "M";
        if (value < 1e12) return Math.floor(value / 1e9) + "B";
        return Math.floor(value / 1e12) + "T";
    }

    static number_to_time(seconds: number): string[] {
        const hours = Math.floor(seconds / 3600);
        seconds -= 3600 * hours;
        let h = hours.toString();
        let m = Math.floor(seconds / 60).toString();
        let s = (seconds % 60).toString();
        if (h.length === 1) h = "0" + h;
        if (m.length === 1) m = "0" + m;
        if (s.length === 1) s = "0" + s;
        return [h, m, s];
    }

    static set_normal_angle(angle: number): number {
        while (angle > 360) angle -= 360;
        while (angle < 0) angle += 360;
        return angle;
    }

    static compare_version(v1: string, v2: string): number {
        const parts1 = v1.split(".");
        const parts2 = v2.split(".");
        const len = Math.max(parts1.length, parts2.length);
        while (parts1.length < len) parts1.push("0");
        while (parts2.length < len) parts2.push("0");

        for (let i = 0; i < len; i++) {
            const a = parseInt(parts1[i]);
            const b = parseInt(parts2[i]);
            if (a > b) return 1;
            if (a < b) return -1;
        }
        return 0;
    }

    static is_today(dateStr: string): boolean {
        const now = new Date();
        let target: Date;
        if (dateStr && dateStr !== "") {
            target = new Date(dateStr);
        } else {
            target = new Date();
            target.setDate(target.getDate() - 1);
        }
        return (
            now.getFullYear() === target.getFullYear() &&
            now.getMonth() === target.getMonth() &&
            now.getDate() === target.getDate()
        );
    }

    static is_safe_area(): boolean {
        const isSafePixel = (w: number, h: number): boolean => {
            return (
                (w === 2280 && h === 1080) ||
                (w === 1792 && h === 828) ||
                (w === 2436 && h === 1125) ||
                (w === 2688 && h === 1242)
            );
        };

        switch (LQPlatformUtil.get_platform() as LQPlatformType) {
            case LQPlatformType.baidu: {
                const info = swan.getSystemInfoSync();
                return isSafePixel(info.pixelRatio * info.screenWidth, info.pixelRatio * info.screenHeight);
            }
            case LQPlatformType.qq: {
                const info = qq.getSystemInfoSync();
                return isSafePixel(info.pixelRatio * info.screenWidth, info.pixelRatio * info.screenHeight);
            }
            case LQPlatformType.tt: {
                const info = tt.getSystemInfoSync();
                return isSafePixel(info.pixelRatio * info.screenWidth, info.pixelRatio * info.screenHeight);
            }
            case LQPlatformType.oppo:
            case LQPlatformType.vivo: {
                const info = qg.getSystemInfoSync();
                return isSafePixel(info.pixelRatio * info.screenWidth, info.pixelRatio * info.screenHeight);
            }
            case LQPlatformType.wx: {
                const info = wx.getSystemInfoSync();
                return isSafePixel(info.pixelRatio * info.screenWidth, info.pixelRatio * info.screenHeight);
            }
            case LQPlatformType.android:
                break;
            case LQPlatformType.ios: {
                const frame = view.getFrameSize();
                return isSafePixel(frame.width, frame.height);
            }
        }
        return false;
    }

    static deep_clone(value: any): any {
        if (typeof value !== "object" || value == null) {
            return value;
        }
        const out: any = value instanceof Array ? [] : {};
        for (const key in value) {
            if (typeof value[key] === "object") {
                out[key] = LQBaseUtil.deep_clone(value[key]);
            } else {
                out[key] = value[key];
            }
        }
        return out;
    }
}
