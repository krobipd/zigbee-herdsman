"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdapterTransport = void 0;
const node_events_1 = __importDefault(require("node:events"));
const node_net_1 = require("node:net");
const node_os_1 = require("node:os");
const bindings_cpp_1 = require("@serialport/bindings-cpp");
const stream_1 = require("@serialport/stream");
const logger_1 = require("../utils/logger");
const utils_1 = require("./utils");
const NS = "zh:adapter:transport";
/** A raw serial or TCP connection shared by an adapter's protocol stack. */
class AdapterTransport extends node_events_1.default.EventEmitter {
    serialPort;
    socket;
    opening = false;
    closing = false;
    options;
    /** Access to the lower level, arch-specific binding. Mainly for tests. */
    serialPortBinding;
    // TODO: WORKAROUND https://github.com/serialport/node-serialport/issues/3148
    node26SerialWorkaround;
    constructor(options) {
        super();
        this.options = options;
    }
    get isOpen() {
        return !this.opening && !this.closing && (this.serialPort?.isOpen ?? (this.socket !== undefined && !this.socket.closed));
    }
    get isOpening() {
        return this.opening;
    }
    get isClosing() {
        return this.closing;
    }
    get isSerial() {
        return this.serialPort !== undefined;
    }
    get rtscts() {
        return this.options.rtscts ?? false;
    }
    get serialPortInstance() {
        return this.serialPort;
    }
    get socketInstance() {
        return this.socket;
    }
    async open(serialNoFlowCtrl = false) {
        if (this.isOpen) {
            await this.close();
        }
        if (!this.options.path) {
            throw new Error("Cannot open transport without a path");
        }
        this.opening = true;
        try {
            if ((0, utils_1.isTcpPath)(this.options.path)) {
                await this.openSocket(this.options.path);
            }
            else {
                await this.openSerial(this.options.path, serialNoFlowCtrl);
            }
        }
        finally {
            this.opening = false;
        }
    }
    async close() {
        if (this.closing || (!this.serialPort && !this.socket)) {
            return;
        }
        this.closing = true;
        const serialPort = this.serialPort;
        const socket = this.socket;
        this.serialPort = undefined;
        this.socket = undefined;
        try {
            if (serialPort) {
                serialPort.removeAllListeners();
                clearInterval(this.node26SerialWorkaround);
                this.node26SerialWorkaround = undefined;
                if (serialPort.isOpen) {
                    await new Promise((resolve, reject) => {
                        serialPort.close((err) => (err ? reject(err) : resolve()));
                    });
                }
            }
            else if (socket) {
                socket.removeAllListeners();
                socket.destroy();
            }
        }
        finally {
            this.closing = false;
        }
    }
    write(data) {
        if (!this.isOpen) {
            throw new Error("Cannot write while transport is closed");
        }
        // expensive and very verbose, enable locally only if necessary
        // logger.debug(() => `>>>> [TRANSPORT ${data.toString("hex")}]`, NS);
        // biome-ignore lint/style/noNonNullAssertion: one always valid from top check
        return (this.serialPort ?? this.socket).write(data);
    }
    async set(options) {
        if (!this.serialPort?.isOpen) {
            throw new Error("Cannot set while serial transport is closed");
        }
        await new Promise((resolve, reject) => {
            this.serialPort?.set(options, (err) => (err ? reject(err) : resolve()));
        });
    }
    async get() {
        if (!this.serialPort?.isOpen) {
            throw new Error("Cannot get while serial transport is closed");
        }
        return await new Promise((resolve, reject) => {
            this.serialPort?.get((err, options) => (err ? reject(err) : resolve(options)));
        });
    }
    /**
     * TODO: enhance flow control setting (no, sw, hw) instead of relying on in-adapter boolean flipping
     *       requires Z2M migration for no-break
     */
    async openSerial(path, noFlowCtrl) {
        const rtscts = this.options.rtscts ?? false;
        const swFlow = !rtscts && !noFlowCtrl;
        if (!this.serialPortBinding) {
            this.serialPortBinding = (0, bindings_cpp_1.autoDetect)();
        }
        const openOptions = {
            path,
            baudRate: this.options.baudRate ?? 115200,
            rtscts,
            xon: swFlow,
            xoff: swFlow,
            dataBits: 8,
            parity: "none",
            stopBits: 1,
            autoOpen: false,
            binding: this.serialPortBinding,
        };
        if ((0, node_os_1.platform)() === "win32") {
            // this controls `DTR` on "open", whereas on Unix, it's on "close"
            // https://github.com/serialport/bindings-cpp/blob/19820c39fbbedc1b5f09d6508b5ef1268df3d455/src/serialport_win.cpp#L123-L127
            // https://github.com/serialport/bindings-cpp/blob/19820c39fbbedc1b5f09d6508b5ef1268df3d455/src/serialport_unix.cpp#L254-L256
            openOptions.hupcl = false;
        }
        const serialPort = new stream_1.SerialPortStream(openOptions);
        this.serialPort = serialPort;
        serialPort.on("data", (data) => {
            // expensive and very verbose, enable locally only if necessary
            // logger.debug(() => `<<<< [TRANSPORT ${data.toString("hex")}]`, NS);
            this.emit("data", data);
        });
        serialPort.once("close", (error) => this.onClose(serialPort, error));
        serialPort.on("error", (error) => logger_1.logger.error(`Serial port error: ${error}`, NS));
        // TODO: WORKAROUND https://github.com/serialport/node-serialport/issues/3148
        /* v8 ignore start */
        {
            const [nodeMajor = 0, nodeMinor = 0] = process.versions.node.split(".").map(Number);
            if (nodeMajor > 26 || (nodeMajor === 26 && nodeMinor > 3)) {
                this.node26SerialWorkaround = setInterval(() => undefined, 16).unref();
            }
        }
        /* v8 ignore stop */
        try {
            await new Promise((resolve, reject) => {
                serialPort.open((err) => (err ? reject(err) : resolve()));
            });
            logger_1.logger.info("Serial port opened", NS);
        }
        catch (error) {
            clearInterval(this.node26SerialWorkaround);
            this.node26SerialWorkaround = undefined;
            this.serialPort = undefined;
            serialPort.removeAllListeners();
            // defensive but likely unreachable, can't test
            /* v8 ignore start */
            if (serialPort.isOpen) {
                await new Promise((resolve, reject) => {
                    serialPort.close((err) => (err ? reject(err) : resolve()));
                });
            }
            /* v8 ignore stop */
            throw error;
        }
    }
    async openSocket(path) {
        const { host, port } = (0, utils_1.parseTcpPath)(path);
        const socket = new node_net_1.Socket();
        this.socket = socket;
        socket.setNoDelay(true);
        socket.setKeepAlive(true, 15000);
        socket.on("data", (data) => {
            // expensive and very verbose, enable locally only if necessary
            // logger.debug(() => `<<<< [TRANSPORT ${data.toString("hex")}]`, NS);
            this.emit("data", data);
        });
        socket.once("close", (error) => this.onClose(socket, error));
        socket.on("error", (error) => logger_1.logger.error(`TCP socket error: ${error}`, NS));
        try {
            await new Promise((resolve, reject) => {
                const onError = (error) => {
                    socket.removeListener("connect", resolve);
                    reject(error);
                };
                socket.once("error", onError);
                socket.once("connect", () => {
                    socket.removeListener("error", onError);
                    resolve();
                });
                socket.connect(port, host);
            });
            logger_1.logger.info("Socket opened", NS);
        }
        catch (error) {
            this.socket = undefined;
            socket.removeAllListeners();
            socket.destroy();
            throw error;
        }
    }
    onClose(port, error) {
        if (port === this.serialPort) {
            clearInterval(this.node26SerialWorkaround);
            this.node26SerialWorkaround = undefined;
            this.serialPort = undefined;
        }
        else if (port === this.socket) {
            this.socket = undefined;
            // defensive but likely unreachable, can't test
            /* v8 ignore start */
        }
        else {
            return;
        }
        /* v8 ignore stop */
        this.emit("close", error);
    }
}
exports.AdapterTransport = AdapterTransport;
//# sourceMappingURL=transport.js.map