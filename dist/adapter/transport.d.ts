import events from "node:events";
import { Socket } from "node:net";
import { type SetOptions } from "@serialport/bindings-cpp";
import { type ModemBitsCallback, type OpenOptions, SerialPortStream } from "@serialport/stream";
import type { TransportOptions } from "./tstype";
interface TransportEventMap {
    data: [data: Buffer];
    close: [error?: boolean | Error];
}
/** A raw serial or TCP connection shared by an adapter's protocol stack. */
export declare class AdapterTransport extends events.EventEmitter<TransportEventMap> {
    private serialPort?;
    private socket?;
    private opening;
    private closing;
    readonly options: TransportOptions;
    /** Access to the lower level, arch-specific binding. Mainly for tests. */
    serialPortBinding: OpenOptions["binding"] | undefined;
    private node26SerialWorkaround;
    constructor(options: TransportOptions);
    get isOpen(): boolean;
    get isOpening(): boolean;
    get isClosing(): boolean;
    get isSerial(): boolean;
    get rtscts(): boolean;
    get serialPortInstance(): SerialPortStream | undefined;
    get socketInstance(): Socket | undefined;
    open(serialNoFlowCtrl?: boolean): Promise<void>;
    close(): Promise<void>;
    write(data: Buffer): boolean;
    set(options: SetOptions): Promise<void>;
    get(): Promise<Parameters<ModemBitsCallback>[1]>;
    /**
     * TODO: enhance flow control setting (no, sw, hw) instead of relying on in-adapter boolean flipping
     *       requires Z2M migration for no-break
     */
    private openSerial;
    private openSocket;
    private onClose;
}
export {};
//# sourceMappingURL=transport.d.ts.map