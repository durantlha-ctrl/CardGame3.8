import * as cc from "cc";
/**
 * 通用数值/随机/几何辅助工具集合（静态方法）。
 *
 * 注意：原版有两个实例方法（createUserId / createVideoId）但实际未被外部调用，
 * 这里保留同名 prototype 方法以维持兼容（生成的 ID 仅在内部短暂使用，未返回出去）。
 */
export class NumberUtil {
    /** 1 个参数：返回 [0, e) 的整数；2 个参数：返回 [e, t] 的整数。 */
    static randomNum(e: number, t?: number): number {
        switch (arguments.length) {
            case 1:
                return parseInt((Math.random() * e).toString(), 10);
            case 2:
                return parseInt((Math.random() * (t - e + 1) + e).toString(), 10);
            default:
                return 0;
        }
    }

    /** 在 [offset, offset+max) 区间内不重复抽取 count 个整数。 */
    static randomArr(count: number, max: number, offset?: number, _unused?: any): number[] {
        const picked: number[] = [];

        function pick(): number {
            const candidate = parseInt((max * Math.random()).toString());
            for (let i = 0; i < picked.length; i++) {
                if (picked[i] === candidate) {
                    return pick();
                }
            }
            picked.push(candidate + offset);
            return candidate;
        }

        if (arguments.length < 3) {
            offset = 0;
        }

        const result: number[] = [];
        for (let i = 0; i < count && i < max; i++) {
            result.push(pick());
        }
        return result;
    }

    /**
     * 从数组中随机抽取 count 个元素（不重复，使用洗牌算法）。
     *
     * 返回 `any` 是为了兼容旧逻辑：旧代码在拿到结果后会直接 `parseInt(f)`，
     * 依赖 JS 的 Array.toString() 行为（单元素数组会输出字符串），保持 `any` 避免破坏。
     */
    static getRandomArrayElements(arr: any[], count: number): any {
        const shuffled = arr.slice(0);
        let n = arr.length;
        const min = n - count;
        let temp: any;
        let randomIndex: number;
        while (n-- > min) {
            randomIndex = Math.floor((n + 1) * Math.random());
            temp = shuffled[randomIndex];
            shuffled[randomIndex] = shuffled[n];
            shuffled[n] = temp;
        }
        return shuffled.slice(min);
    }

    /** 把向量 t 围绕原点旋转 e 度（直接修改并返回 t）。 */
    static rotate(angleDeg: number, t: cc.Vec2): cc.Vec2 {
        const radians = (Math.PI / 180) * angleDeg;
        let sinV = Math.sin(radians);
        let cosV = Math.cos(radians);
        if (cosV < 0.001 && cosV > -0.001) cosV = 0;
        if (sinV < 0.001 && sinV > -0.001) sinV = 0;

        const oldX = t.x;
        t.x = cosV * oldX - sinV * t.y;
        t.y = sinV * oldX + cosV * t.y;
        return t;
    }

    /** 取两点连线相对水平方向的夹角（以度为单位，0~90）。 */
    static judgeAnage(p1: cc.Vec2, p2: cc.Vec2): number {
        const dx = Math.abs(p1.x - p1.y);
        const dy = Math.abs(p2.x - p2.y);
        const len = Math.sqrt(dx * dx + dy * dy);
        return Math.round((Math.asin(dy / len) / Math.PI) * 180);
    }

    /** p1 → p2 的方向相对 baseDir（默认 (0,1)）的有符号夹角（度）。 */
    static getAngle(p1: cc.Vec2, p2: cc.Vec2, baseDir?: cc.Vec2): number {
        if (baseDir === undefined) {
            baseDir = cc.v2(0, 1);
        }
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return -(cc.v2(dx, dy).signAngle(baseDir) / Math.PI) * 180;
    }

    /** 原地打乱数组并返回。 */
    static outOfOrder<T>(arr: T[]): T[] {
        let i = arr.length;
        let temp: T;
        let r: number;
        while (i) {
            r = Math.floor(Math.random() * i--);
            temp = arr[i];
            arr[i] = arr[r];
            arr[r] = temp;
        }
        return arr;
    }

    /** 50% 返回 1，50% 返回 -1。 */
    static randomZFOne(): number {
        return 1 * Math.random() < 0.5 ? 1 : -1;
    }

    createUserId(): void {
        let e = "";
        const t = new Date().getTime().toString();
        const seg = (): string =>
            Math.floor(65536 * (1 + Math.random()))
                .toString(16)
                .substring(1);

        e = seg() + seg() + t.substring(t.length - 8);
        if (e.length < 16) {
            for (let i = e.length; i <= 16; ) {
                i++;
                e += "s";
            }
        } else if (e.length > 16) {
            e = e.slice(0, 16);
        }
    }

    createVideoId(): void {
        const now = new Date();
        now.getMonth();
        now.getDate();
        now.getDate();
        now.getHours();
        now.getHours();
        now.getMinutes();
        now.getMinutes();
        now.getSeconds();
        now.getFullYear();
    }
}
