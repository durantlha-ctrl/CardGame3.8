import * as cc from "cc";
export class LQRect {
    x: number;
    y: number;
    width: number;
    height: number;
    half_width: number;
    half_height: number;

    constructor(x: number, y: number, width: number, height: number) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.half_width = width * 0.5;
        this.half_height = height * 0.5;
    }

    top_left(): cc.Vec2 {
        return new cc.Vec2(this.x - this.half_width, this.y + this.half_height);
    }

    top_right(): cc.Vec2 {
        return new cc.Vec2(this.x + this.half_width, this.y + this.half_height);
    }

    bottom_left(): cc.Vec2 {
        return new cc.Vec2(this.x - this.half_width, this.y - this.half_height);
    }

    bottom_right(): cc.Vec2 {
        return new cc.Vec2(this.x + this.half_width, this.y - this.half_height);
    }

    pos(): cc.Vec2 {
        return new cc.Vec2(this.x, this.y);
    }

    sub(rect: LQRect): cc.Vec2 {
        return new cc.Vec2(rect.x - this.x, rect.y - this.y);
    }

    add(point: cc.Vec2): cc.Vec2 {
        return new cc.Vec2(point.x + this.x, point.y + this.y);
    }

    to_cocos_rect(): cc.Rect {
        return new cc.Rect(this.x - this.half_width, this.y - this.half_height, this.width, this.height);
    }
}

export class LQNativeComponent {
    node_btn_arr: cc.Node[] = [];
}

export class LQShareData {
    title: any = null;
    remote_url: any = null;
    url_id: any = null;
    query: any = null;
    content: any = null;
    extra: any = null;
    type: any = null;

    constructor(data: any = {}) {
        if (data.title) {
            this.title = data.title;
        }
        if (data.remote_url) {
            this.remote_url = data.remote_url;
        }
        if (data.url_id) {
            this.url_id = data.url_id;
        }
        if (data.query) {
            this.query = data.query;
        }
        if (data.content) {
            this.content = data.content;
        }
        if (data.extra) {
            this.extra = data.extra;
        }
        if (data.type) {
            this.type = data.type;
        }
    }
}

export class LQPlatformData {
}
