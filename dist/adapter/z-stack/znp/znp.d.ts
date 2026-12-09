import { EventEmitter } from "node:events";
import { ClusterId as ZdoClusterId } from "../../../zspec/zdo";
import type { AdapterTransport } from "../../transport";
import * as Constants from "../constants";
import { Subsystem, Type } from "../unpi/constants";
import type { ZpiObjectPayload } from "./tstype";
import { ZpiObject } from "./zpiObject";
interface ZnpEventMap {
    received: [obj: ZpiObject<"Response">];
}
export declare class Znp extends EventEmitter<ZnpEventMap> {
    private readonly transport;
    private inputBuffer;
    private queue;
    private waitress;
    constructor(transport: AdapterTransport);
    private onTransportData;
    private onFrame;
    open(): Promise<void>;
    private skipBootloader;
    close(): Promise<void>;
    requestWithReply(subsystem: Subsystem, command: string, payload: ZpiObjectPayload, waiterID?: number, timeout?: number, expectedStatuses?: Constants.COMMON.ZnpCommandStatus[]): Promise<ZpiObject>;
    request(subsystem: Subsystem, command: string, payload: ZpiObjectPayload, waiterID?: number, timeout?: number, expectedStatuses?: Constants.COMMON.ZnpCommandStatus[]): Promise<ZpiObject | undefined>;
    requestZdo(clusterId: ZdoClusterId, payload: Buffer, waiterID?: number): Promise<void>;
    private waitressTimeoutFormatter;
    waitFor(type: Type, subsystem: Subsystem, command: string, target: number | string | undefined, transid: number | undefined, state: number | undefined, timeout?: number): {
        start: () => {
            promise: Promise<ZpiObject>;
            ID: number;
        };
        ID: number;
    };
    private waitressValidator;
}
export {};
//# sourceMappingURL=znp.d.ts.map