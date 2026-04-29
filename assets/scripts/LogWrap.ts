import * as cc from "cc";
/**
 * 日志输出包装：在控制台前缀里附带 [HH:MM:mmm] 时间戳与调用源文件信息。
 * 仅供调试使用；在小游戏平台上 cc.log/console.log 都可用。
 */
export class LogWrap {
    static getDateString(): string {
        const now = new Date();
        let result = "";

        let hour = now.getHours().toString();
        result += (hour.length === 1 ? "0" + hour : hour) + ":";

        let minute = now.getMinutes().toString();
        result += (minute.length === 1 ? "0" + minute : minute) + ":";

        let ms = now.getMilliseconds().toString();
        if (ms.length === 1) ms = "00" + ms;
        if (ms.length === 2) ms = "0" + ms;
        result += ms;

        return "[" + result + "]";
    }

    static stack(depth: number): string {
        const lines = new Error().stack.split("\n");
        lines.shift();

        const frames: any[] = [];
        lines.forEach((line) => {
            const stripped = line.substring(7);
            const parts = stripped.split(" ");
            if (parts.length < 2) {
                frames.push(parts[0]);
            } else {
                const obj: any = {};
                obj[parts[0]] = parts[1];
                frames.push(obj);
            }
        });

        const keys: string[] = [];
        if (depth < frames.length - 1) {
            for (const k in frames[depth]) {
                keys.push(k);
            }
        }
        const segments = keys[0].split(".");
        return segments[0] + ".js->" + segments[1] + ": ";
    }

    static log(...args: any[]): void {
        const out = console.log || cc.log;
        out.call(
            this,
            "%s%s:" + cc.js.formatStr.apply(cc, args),
            LogWrap.stack(2),
            LogWrap.getDateString()
        );
    }

    static info(...args: any[]): void {
        const out = console.log || cc.log;
        out.call(
            this,
            "%c%s%s:" + cc.js.formatStr.apply(cc, args),
            "color:#00CD00;",
            LogWrap.stack(2),
            LogWrap.getDateString()
        );
    }

    static warn(...args: any[]): void {
        const out = console.log || cc.log;
        out.call(
            this,
            "%c%s%s:" + cc.js.formatStr.apply(cc, args),
            "color:#ee7700;",
            LogWrap.stack(2),
            LogWrap.getDateString()
        );
    }

    static err(...args: any[]): void {
        const out = console.log || cc.log;
        out.call(
            this,
            "%c%s%s:" + cc.js.formatStr.apply(cc, args),
            "color:red",
            LogWrap.stack(2),
            LogWrap.getDateString()
        );
    }
}
