import * as cc from "cc";
/**
 * 寻路 / 网格点位类。
 * 用于 AStar 等模块描述一个可行走的格子。
 */
export class Point {
    x: number;
    y: number;
    walkable: boolean = true;
    costMultiplier: number = 1;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }
}

// 兼容旧代码的具名导出（旧代码以 `Point.Point` 之名访问）。
export default Point;
