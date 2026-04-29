// @ts-nocheck
import * as cc from "cc";
import AndroidApi from "./AndroidApi";

const { ccclass, property } = cc._decorator;

/**
 * 实名登记页面（仅 Android 部分渠道走流程）。
 *
 * 提交后向后端发起 GET 校验，code===1000 视为通过；通过后写 localStorage 并广播
 * shiMingComplete，否则用 Java 层 toast 提示。
 */
@ccclass
export default class ShiMing extends cc.Component {
    @property(cc.EditBox)
    NameEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    IdEditBox: cc.EditBox = null;

    @property(cc.Node)
    guangbiao1_1: cc.Node = null;

    @property(cc.Node)
    guangbiao1_2: cc.Node = null;

    @property(cc.Node)
    guangbiao2_1: cc.Node = null;

    @property(cc.Node)
    guangbiao2_2: cc.Node = null;

    onLoad(...args: any[]): void {
        // 节点与组件由编辑器手动拖拽绑定。
    }

    showTip(message: string, ..._rest: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            jsb.reflection.callStaticMethod(
                AndroidApi.get().javaUrl,
                "showToask",
                "(Ljava/lang/String;)V",
                message
            );
        }
    }

    click_submit(...args: any[]): void {
        console.log("提交");
        this.http("", (success: boolean) => {
            if (success) {
                cc.sys.localStorage.setItem("shiMing", "yes");
                cc.game.emit("shiMingComplete");
            } else {
                this.showTip("验证失败，请输入正确的姓名和身份证号！");
            }
        });
    }

    http(url: string, callback: (success: boolean) => void, ..._rest: any[]): void {
        const xhr = new XMLHttpRequest();
        xhr.open(
            "GET",
            url + "?idcard=" + this.IdEditBox.string + "&name=" + this.NameEditBox.string,
            true
        );
        xhr.setRequestHeader("Content-type", "application/json; charset=utf-8");
        xhr.onreadystatechange = () => {
            console.log(" 实名当前返回的状态码:", xhr.readyState, xhr.status);
            if (xhr.readyState !== 4) {
                callback(false);
                return;
            }
            if (xhr.status < 200 || xhr.status > 207) {
                callback(false);
                return;
            }
            const statusText = xhr.statusText;
            const outer = JSON.parse(xhr.responseText);
            console.log("Status: Got GET response! " + statusText);
            console.log("获取回来的函数:", outer);
            const inner = JSON.parse(outer.data);
            console.log("json:", inner);
            if (inner.code === 1000) {
                callback(true);
            } else {
                callback(false);
            }
        };
        xhr.send(null);
    }

    select(_e?: any, value?: string, ..._rest: any[]): void {
        this.guangbiao1_2.active = value === "1";
        this.guangbiao2_2.active = value === "2";
    }

    change(...args: any[]): void {}
}
