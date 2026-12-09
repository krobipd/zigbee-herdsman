import { EventEmitter } from "node:events";
import type { AdapterTransport } from "../../transport";
type EZSPPacket = {
    sequence: number;
};
export declare class SerialDriver extends EventEmitter {
    private readonly transport;
    private parserTail;
    private initialized;
    private sendSeq;
    private recvSeq;
    private ackSeq;
    private rejectCondition;
    private waitress;
    private queue;
    private boundOnTransportData;
    private boundOnTransportClose;
    constructor(transport: AdapterTransport);
    private onTransportData;
    private onTransportClose;
    private unstuff;
    private writeFrame;
    connect(): Promise<void>;
    private onFrame;
    private handleDATA;
    private handleACK;
    private handleNAK;
    private handleRST;
    private handleRSTACK;
    private handleError;
    reset(): Promise<void>;
    close(): Promise<void>;
    isInitialized(): boolean;
    sendDATA(data: Buffer): Promise<void>;
    waitFor(sequence: number, timeout?: number): {
        start: () => {
            promise: Promise<EZSPPacket>;
            ID: number;
        };
        ID: number;
    };
    private waitressTimeoutFormatter;
    private waitressValidator;
}
export {};
//# sourceMappingURL=uart.d.ts.map