import EventEmitter from "node:events";
import type { AdapterTransport } from "../transport";
import { type ZBOSSFrame } from "./frame";
export declare class ZBOSSUart extends EventEmitter {
    private readonly transport;
    private inputBuffer;
    private sendSeq;
    private recvSeq;
    private ackSeq;
    private waitress;
    private queue;
    inReset: boolean;
    constructor(transport: AdapterTransport);
    private onTransportData;
    get portOpen(): boolean | undefined;
    start(): Promise<boolean>;
    stop(): Promise<void>;
    private onFrame;
    sendBuffer(buf: Buffer): Promise<void>;
    sendFrame(frame: ZBOSSFrame): Promise<void>;
    private sendDATA;
    private handleACK;
    private sendACK;
    private writeBuffer;
    private makePack;
    private waitFor;
    private waitressTimeoutFormatter;
    private waitressValidator;
}
//# sourceMappingURL=uart.d.ts.map