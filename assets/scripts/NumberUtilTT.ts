import * as cc from "cc";
type BigNumberLike = string | number;

function normalizeInteger(value: BigNumberLike): string {
    const text = String(value).replace(/[^\d]/g, "");
    const normalized = text.replace(/^0+/, "");
    return normalized || "0";
}

function compareInteger(left: BigNumberLike, right: BigNumberLike): number {
    const leftText = normalizeInteger(left);
    const rightText = normalizeInteger(right);

    if (leftText.length > rightText.length) {
        return 1;
    }

    if (leftText.length < rightText.length) {
        return -1;
    }

    if (leftText === rightText) {
        return 0;
    }

    return leftText > rightText ? 1 : -1;
}

function padLeft(value: string, length: number): string {
    while (value.length < length) {
        value = "0" + value;
    }

    return value;
}

function addInteger(left: BigNumberLike, right: BigNumberLike): string {
    let leftText = normalizeInteger(left);
    let rightText = normalizeInteger(right);
    const maxLength = Math.max(leftText.length, rightText.length);

    leftText = padLeft(leftText, maxLength);
    rightText = padLeft(rightText, maxLength);

    let carry = 0;
    let result = "";

    for (let i = maxLength - 1; i >= 0; i--) {
        const sum = Number(leftText[i]) + Number(rightText[i]) + carry;
        result = String(sum % 10) + result;
        carry = Math.floor(sum / 10);
    }

    if (carry > 0) {
        result = String(carry) + result;
    }

    return normalizeInteger(result);
}

function subtractInteger(left: BigNumberLike, right: BigNumberLike): string | false {
    if (compareInteger(left, right) < 0) {
        return false;
    }

    let leftText = normalizeInteger(left);
    let rightText = normalizeInteger(right);
    rightText = padLeft(rightText, leftText.length);

    let borrow = 0;
    let result = "";

    for (let i = leftText.length - 1; i >= 0; i--) {
        let value = Number(leftText[i]) - Number(rightText[i]) - borrow;
        borrow = 0;

        if (value < 0) {
            value += 10;
            borrow = 1;
        }

        result = String(value) + result;
    }

    return normalizeInteger(result);
}

function decimalScale(value: BigNumberLike): { integer: string; scale: number } {
    const text = String(value);
    const parts = text.split(".");
    return {
        integer: normalizeInteger(parts.join("")),
        scale: parts[1] ? parts[1].length : 0,
    };
}

function multiplyInteger(left: BigNumberLike, right: BigNumberLike): string {
    const leftText = normalizeInteger(left);
    const rightText = normalizeInteger(right);
    const result = new Array(leftText.length + rightText.length);

    for (let i = 0; i < result.length; i++) {
        result[i] = 0;
    }

    for (let i = leftText.length - 1; i >= 0; i--) {
        for (let j = rightText.length - 1; j >= 0; j--) {
            const index = i + j + 1;
            const value = Number(leftText[i]) * Number(rightText[j]) + result[index];
            result[index] = value % 10;
            result[index - 1] += Math.floor(value / 10);
        }
    }

    return normalizeInteger(result.join(""));
}

function formatTwoDigits(value: number): string {
    return value < 10 ? "0" + value : String(value);
}

const units: string[] = ["", "K", "M", "B", "T"];
for (let group = 0; group < 2; group++) {
    for (let index = 0; index < 26; index++) {
        units.push(String.fromCharCode(65 + group) + String.fromCharCode(65 + index));
    }
}

export let NumberUtil: any = {
    unit_format(value: BigNumberLike): string {
        let text = String(value);
        let unit = "";

        if (text.length > 6) {
            const remainder = text.length % 3;
            const unitIndex = Math.floor(text.length / 3) - (remainder === 0 ? 2 : 1);
            unit = units[unitIndex] || "";
            text = text.substr(0, text.length - unitIndex * 3);
        }

        return this.number_format(text, 0, ",") + unit;
    },

    number_format(value: BigNumberLike, decimals: number = 0, separator: string = ","): string {
        const numberValue = isFinite(Number(value)) ? Number(value) : 0;
        const fixed = decimals > 0
            ? String(Math.ceil(numberValue * Math.pow(10, decimals)) / Math.pow(10, decimals))
            : String(Math.round(numberValue));
        const parts = fixed.split(".");

        while (/(-?\d+)(\d{3})/.test(parts[0])) {
            parts[0] = parts[0].replace(/(-?\d+)(\d{3})/, "$1" + separator + "$2");
        }

        if (decimals > 0) {
            parts[1] = parts[1] || "";
            while (parts[1].length < decimals) {
                parts[1] += "0";
            }
        }

        return parts.join(".");
    },

    setNumberLength(value: BigNumberLike, length: number): string {
        return padLeft(String(value), length);
    },

    time_format(seconds: number): string {
        const hour = Math.floor(seconds / 3600);
        const minute = Math.floor((seconds % 3600) / 60);
        const second = Math.floor(seconds % 60);
        return formatTwoDigits(hour) + ":" + formatTwoDigits(minute) + ":" + formatTwoDigits(second);
    },

    sortByType<T>(list: T[], key: string): T[] {
        return list.sort((left: any, right: any) => {
            if (!left || !right || typeof left !== "object" || typeof right !== "object") {
                throw new Error("sortByType expects object items");
            }

            if (left[key] === right[key]) {
                return 0;
            }

            return left[key] < right[key] ? -1 : 1;
        });
    },

    countTime(seconds: number, callback: (seconds: number) => void): number {
        callback(seconds);

        const timer = setInterval(() => {
            seconds -= 1;
            if (seconds >= 0) {
                callback(seconds);
                return;
            }

            cc.log("stop Interval=" + timer);
            clearInterval(timer);
        }, 1000);

        return timer;
    },

    clearInterval(timer: number) {
        cc.log("clearInterval=" + timer);
        clearInterval(timer);
    },

    isOneDay(leftTime: BigNumberLike, rightTime: BigNumberLike): boolean {
        const leftDate = new Date(parseInt(String(leftTime), 10));
        const rightDate = new Date(parseInt(String(rightTime), 10));
        return leftDate.getFullYear() === rightDate.getFullYear()
            && leftDate.getMonth() === rightDate.getMonth()
            && leftDate.getDate() === rightDate.getDate();
    },

    randomNum(min: number, max?: number): number {
        if (max === undefined) {
            return Math.floor(Math.random() * min + 1);
        }

        return Math.floor(Math.random() * (max - min + 1) + min);
    },

    galaxyAdd(left: BigNumberLike, right: BigNumberLike): string {
        return addInteger(left, right);
    },

    galaxySub(left: BigNumberLike, right: BigNumberLike): string | false {
        return subtractInteger(left, right);
    },

    galaxyMut(left: BigNumberLike, right: BigNumberLike): string {
        const rightValue = decimalScale(right);
        const result = multiplyInteger(left, rightValue.integer);

        if (rightValue.scale <= 0) {
            return result;
        }

        const trimmed = result.length > rightValue.scale
            ? result.substring(0, result.length - rightValue.scale)
            : "0";
        return normalizeInteger(trimmed);
    },

    galaxyDiv(left: BigNumberLike, right: BigNumberLike): [string, number] {
        const dividend = normalizeInteger(left);
        const divisor = parseInt(normalizeInteger(right), 10);

        if (divisor === 0) {
            return ["0", 0];
        }

        let remainder = 0;
        let quotient = "";

        for (let i = 0; i < dividend.length; i++) {
            const current = remainder * 10 + Number(dividend[i]);
            quotient += String(Math.floor(current / divisor));
            remainder = current % divisor;
        }

        return [normalizeInteger(quotient), remainder];
    },

    cmpBigInt(left: BigNumberLike, right: BigNumberLike): number {
        return compareInteger(left, right);
    },

    compare(left: BigNumberLike, right: BigNumberLike): boolean {
        return compareInteger(left, right) >= 0;
    },

    millisecondToDate(milliseconds: number): string {
        const seconds = milliseconds < 500 ? 0 : Math.floor(milliseconds / 1000);
        const hour = Math.floor(seconds / 3600);
        const minute = Math.floor((seconds % 3600) / 60);
        const second = seconds % 60;
        return formatTwoDigits(hour) + ":" + formatTwoDigits(minute) + ":" + formatTwoDigits(second);
    },

    millisecondToMinute(milliseconds: number): string {
        const seconds = milliseconds < 500 ? 0 : Math.floor(milliseconds / 1000);
        const minute = Math.floor(seconds / 60);
        const second = seconds % 60;
        return formatTwoDigits(minute) + ":" + formatTwoDigits(second);
    },

    format(template: string, params: { [key: string]: any }): string {
        if (!template || !params || typeof params !== "object") {
            return template;
        }

        for (const key in params) {
            if (Object.prototype.hasOwnProperty.call(params, key) && params[key] !== null && params[key] !== undefined) {
                template = template.replace(new RegExp("({" + key + "})", "g"), String(params[key]));
            }
        }

        return template;
    },

    webCopyString(value: BigNumberLike): boolean {
        const text = String(value);
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        textarea.style.fontSize = "12pt";

        const selection = getSelection();
        const selectedRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

        document.body.appendChild(textarea);
        textarea.select();
        textarea.selectionStart = 0;
        textarea.selectionEnd = text.length;

        let success = false;
        try {
            success = document.execCommand("copy");
        } catch (error) {
            success = false;
        }

        document.body.removeChild(textarea);

        if (selection && selectedRange) {
            selection.removeAllRanges();
            selection.addRange(selectedRange);
        }

        return success;
    },
};
