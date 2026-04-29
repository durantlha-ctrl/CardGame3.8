import * as cc from "cc";
/**
 * 全局存档数据容器。
 * 仅作为简单的 KV 容器使用，运行时由各模块按需写入/读取。
 */
export const gameCunDang: { [key: string]: any } = {};
