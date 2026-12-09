import { EventEmitter } from "node:events";
import * as Zdo from "../../../zspec/zdo";
import type { EndDeviceAnnounce, GenericZdoResponse } from "../../../zspec/zdo/definition/tstypes";
import type { AdapterTransport } from "../../transport";
import { ZiGateCommandCode, type ZiGateObjectPayload } from "./constants";
import ZiGateObject from "./ziGateObject";
type ZdoWaitressMatcher = {
    clusterId: number;
    target?: number | string;
};
interface ZiGateEventMap {
    close: [];
    zdoResponse: [Zdo.ClusterId, GenericZdoResponse];
    received: [ZiGateObject];
    LeaveIndication: [ZiGateObject];
    DeviceAnnounce: [EndDeviceAnnounce];
}
export default class ZiGate extends EventEmitter<ZiGateEventMap> {
    private readonly transport;
    private inputBuffer;
    private queue;
    private waitress;
    private zdoWaitress;
    constructor(transport: AdapterTransport);
    sendCommand(code: ZiGateCommandCode, payload?: ZiGateObjectPayload, timeout?: number, extraParameters?: object, disableResponse?: boolean): Promise<ZiGateObject>;
    requestZdo(clusterId: Zdo.ClusterId, payload: Buffer): Promise<boolean>;
    close(): Promise<void>;
    private onTransportData;
    private onFrame;
    private waitressTimeoutFormatter;
    private waitressValidator;
    zdoWaitFor(matcher: ZdoWaitressMatcher): ReturnType<typeof this.zdoWaitress.waitFor>;
    private zdoWaitressValidator;
}
export {};
//# sourceMappingURL=zigate.d.ts.map