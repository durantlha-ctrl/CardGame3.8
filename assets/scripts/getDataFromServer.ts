import "./cocos24-compat";
import * as cc from "cc";
import { _gameStateData, _userData, UserDataManger } from "./gameDataManager";

const { ccclass } = cc._decorator;

@ccclass
export default class getDataFromServer {
    static openId = "";

    private static resolveOpenId(done: (openId: string) => void): void {
        if (this.openId) {
            done(this.openId);
            return;
        }
        if (_userData.openId) {
            done(_userData.openId);
            return;
        }
        this.getOpenId((ok) => {
            done(ok ? this.openId : "");
        });
    }

    static setUserData(data: any, callback?: (ok: boolean) => void): void {
        console.log("设置用户数据");
        this.resolveOpenId((openId) => {
            if (!openId) {
                console.log("openID是空的:");
                return;
            }

            const body = {
                userName: _userData.gameName,
                headIconUrl: _userData.headIconUrl,
                dayNum: data.dayNum,
                cardRenNum: data.cardRenNum,
                platform: "zijie_dddl",
                openId,
            };
            const xhr = cc.loader.getXMLHttpRequest();
            xhr.open("POST", "", true);
            xhr.setRequestHeader("Content-type", "application/json; charset=utf-8");
            xhr.onreadystatechange = () => {
                console.log("setUserData当前返回的状态码:", xhr.readyState, xhr.status);
                if (xhr.readyState !== 4) {
                    return;
                }
                if (xhr.status >= 200 && xhr.status <= 207) {
                    const resp = JSON.parse(xhr.responseText);
                    console.log("2 setUserData 获取回来的函数:", resp);
                    callback?.(resp.errno == 0);
                    return;
                }
                callback?.(false);
            };
            console.log("setUserData请求的竖格式:", body);
            xhr.send(JSON.stringify(body));
        });
    }

    static getUserData(callback?: (ok: boolean) => void): void {
        console.log("读取用户数据");
        this.resolveOpenId((openId) => {
            if (!openId) {
                console.log("openID是空的:");
                return;
            }

            const body = {
                platform: "zijie_dddl",
                openId,
            };
            const xhr = cc.loader.getXMLHttpRequest();
            xhr.open("POST", "", true);
            xhr.setRequestHeader("Content-type", "application/json; charset=utf-8");
            xhr.onreadystatechange = () => {
                console.log("getUserData 当前返回的状态码:", xhr.readyState, xhr.status);
                if (xhr.readyState !== 4) {
                    return;
                }
                if (xhr.status >= 200 && xhr.status <= 207) {
                    const resp = JSON.parse(xhr.responseText);
                    console.log("2 getUserData 获取回来的函数:", resp.data);
                    if (resp.errno == 0) {
                        _gameStateData.userMaxDayNum = resp.data.dayNum;
                        _gameStateData.userCardRenNum = resp.data.cardRenNum;
                        callback?.(true);
                        console.log("获取回来的数据:", _gameStateData.userMaxDayNum, _gameStateData.userCardRenNum);
                        return;
                    }
                }
                callback?.(false);
            };
            console.log("getUserData请求的竖格式:", body);
            xhr.send(JSON.stringify(body));
        });
    }

    static getOpenId(callback?: (ok: boolean) => void): void {
        if (!window.tt) {
            callback?.(false);
            return;
        }

        tt.login({
            success: (loginRes) => {
                const xhr = new XMLHttpRequest();
                xhr.open("POST", "", true);
                const body = {
                    code: loginRes.code,
                    appid: "ttaee4d85931da5b4a02",
                };
                console.log("登录的code:", loginRes.code);
                xhr.setRequestHeader("Content-type", "application/json; charset=utf-8");
                xhr.onreadystatechange = () => {
                    console.log(" getOpenId当前返回的状态码:", xhr.readyState, xhr.status);
                    if (xhr.readyState !== 4) {
                        return;
                    }
                    if (xhr.status >= 200 && xhr.status <= 207) {
                        const statusText = xhr.statusText;
                        const resp = JSON.parse(xhr.responseText);
                        console.log("Status: Got GET response! " + statusText);
                        console.log("获取回来的函数:", resp);
                        if (resp.openId && resp.errno == 0) {
                            _userData.openId = resp.openId;
                            UserDataManger.preData();
                            this.openId = resp.openId;
                            callback?.(true);
                            return;
                        }
                    }
                    callback?.(false);
                };
                console.log("请求的竖格式:", body);
                xhr.send(JSON.stringify(body));
            },
            fail: (err) => {
                console.log("login 调用失败", err.errMsg);
            },
        });
    }

    static getRank(data: any, callback?: (ok: boolean, rankData?: any) => void): void {
        console.log("获取排行榜数据");
        this.resolveOpenId((openId) => {
            if (!openId) {
                console.log("openID是空的:");
                return;
            }

            const body = {
                dayNum: data.dayNum,
                cardRenNum: data.cardRenNum,
                platform: "zijie_dddl",
                openId,
            };
            const xhr = cc.loader.getXMLHttpRequest();
            xhr.open("POST", "", true);
            xhr.setRequestHeader("Content-type", "application/json; charset=utf-8");
            xhr.onreadystatechange = () => {
                if (xhr.readyState !== 4) {
                    return;
                }
                if (xhr.status >= 200 && xhr.status <= 207) {
                    const resp = JSON.parse(xhr.responseText);
                    console.log("2 getRank 获取回来的函数:", resp);
                    if (resp.data && resp.errno == 0) {
                        callback?.(true, resp.data);
                        return;
                    }
                }
                callback?.(false);
            };
            xhr.send(JSON.stringify(body));
        });
    }
}
