import * as cc from "cc";
/**
 * 通用单例基类。
 * 子类通过 `MyClass.get()` 取得唯一实例。
 */
export default class SingleBase {
    private static _instance: any = null;

    static get<T extends SingleBase>(this: new () => T): T {
        const ctor: any = this;
        if (!ctor._instance) {
            ctor._instance = new ctor();
        }
        return ctor._instance;
    }

    timer(): Promise<any> {
        return new Promise((resolve, reject) => {
            resolve(reject);
        });
    }
}
