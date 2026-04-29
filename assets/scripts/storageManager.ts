import * as cc from "cc";
/**
 * 本地存储工具类。
 * 对 cc.sys.localStorage 的薄封装，便于统一替换实现。
 */
export default class storageManager {
    static ins: storageManager | null = null;
    private ls: any = cc.sys.localStorage;

    static init(): void {
        this.ins = new storageManager();
    }

    storageData(key: string, value: string): void {
        this.ls.setItem(key, value);
    }

    getData(key: string): string | null {
        return this.ls.getItem(key);
    }

    removeData(key: string): void {
        this.ls.removeItem(key);
    }
}
