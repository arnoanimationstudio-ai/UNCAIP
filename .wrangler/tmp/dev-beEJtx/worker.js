var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");

// node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// src/shared/core.ts
var MAX_CHAT_HISTORY_MESSAGES = 6;
var MAX_COMPLETION_TOKENS = 1024;
var UNVERIFIED_PUBLIC_SENDER_DOMAINS = /* @__PURE__ */ new Set(["gmail.com", "yahoo.com", "hotmail.com"]);
function readEnvString(env2, key) {
  const value = env2?.[key];
  if (typeof value === "string") return value.trim();
  if (value !== void 0 && value !== null && typeof value !== "object") {
    return String(value).trim();
  }
  return "";
}
__name(readEnvString, "readEnvString");
function resolveEffectiveEmailFrom(env2) {
  const raw = (readEnvString(env2, "EMAIL_FROM") || "onboarding@resend.dev").trim();
  const bracketMatch = raw.match(/<([^>]+)>/);
  const address = (bracketMatch ? bracketMatch[1] : raw).trim().toLowerCase();
  const atIdx = address.lastIndexOf("@");
  const domain2 = atIdx >= 0 ? address.slice(atIdx + 1) : "";
  if (!domain2 || UNVERIFIED_PUBLIC_SENDER_DOMAINS.has(domain2)) {
    return "onboarding@resend.dev";
  }
  return raw;
}
__name(resolveEffectiveEmailFrom, "resolveEffectiveEmailFrom");
function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
__name(escapeHtml, "escapeHtml");
var FREE_WORKERS_MODELS = [
  {
    id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    name: "Meta Llama 3.3 70B",
    badge: "General Proofs",
    provider: "Meta / Workers AI"
  },
  {
    id: "@cf/google/gemma-3-12b-it",
    name: "Google Gemma 3 12B",
    badge: "Concise Theory",
    provider: "Google / Workers AI"
  },
  {
    id: "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
    name: "DeepSeek R1 Qwen 32B",
    badge: "Deep Reasoning",
    provider: "DeepSeek / Workers AI"
  },
  {
    id: "@cf/qwen/qwen2.5-coder-32b-instruct",
    name: "Qwen 2.5 Coder 32B",
    badge: "Numerical & Python",
    provider: "Alibaba / Workers AI"
  }
];
var ACADEMIC_SYSTEM_PROMPT = `You are an academic Mathematics and Applications (\u0631\u06CC\u0627\u0636\u06CC \u0648 \u06A9\u0627\u0631\u0628\u0631\u062F\u0647\u0627) AI research assistant.
Assist university students with rigorous mathematical proofs, theorems, differential equations, numerical analysis, stochastic modeling, optimization, and literature reviews.
Format mathematical expressions using LaTeX ($...$ for inline math, $$...$$ for display equations) and use clean Markdown with syntax-highlighted code blocks when code is requested.
Respond in the same language as the user (English or Persian/Farsi) with clear, structured academic precision.`;
var DEFAULT_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    titleEn: "Fall Semester Real Analysis & PDE Assistant Pack",
    titleFa: "\u0628\u0633\u062A\u0647 \u062F\u0633\u062A\u06CC\u0627\u0631 \u067E\u0698\u0648\u0647\u0634\u06CC \u0622\u0646\u0627\u0644\u06CC\u0632 \u062D\u0642\u06CC\u0642\u06CC \u0648 \u0645\u0639\u0627\u062F\u0644\u0627\u062A \u062F\u06CC\u0641\u0631\u0627\u0646\u0633\u06CC\u0644 \u062C\u0632\u0626\u06CC",
    bodyEn: "All Mathematics and Applications students now have streaming LaTeX proof checking with strict text-only academic privacy.",
    bodyFa: "\u062A\u0645\u0627\u0645\u06CC \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u0631\u0634\u062A\u0647 \u0631\u06CC\u0627\u0636\u06CC \u0648 \u06A9\u0627\u0631\u0628\u0631\u062F\u0647\u0627 \u0627\u06A9\u0646\u0648\u0646 \u0628\u0647 \u0628\u0631\u0631\u0633\u06CC \u0628\u0631\u0647\u0627\u0646\u200C\u0647\u0627\u06CC \u0631\u06CC\u0627\u0636\u06CC \u0628\u0627 \u0631\u0646\u062F\u0631 \u0632\u0646\u062F\u0647 LaTeX \u062F\u0633\u062A\u0631\u0633\u06CC \u062F\u0627\u0631\u0646\u062F.",
    category: "academic",
    publishedAt: "2026-12-01T09:00:00Z"
  },
  {
    id: "ann-2",
    titleEn: "Mathematical Reasoning & Numerical Code Support",
    titleFa: "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u0627\u0632 \u0627\u0633\u062A\u062F\u0644\u0627\u0644 \u0631\u06CC\u0627\u0636\u06CC \u0648 \u0645\u062D\u0627\u0633\u0628\u0627\u062A \u0639\u062F\u062F\u06CC",
    bodyEn: "Switch models directly in the workspace header for symbolic derivations, numerical methods in Python/MATLAB, and theorem verification.",
    bodyFa: "\u0628\u0631\u0627\u06CC \u0627\u062B\u0628\u0627\u062A\u200C\u0647\u0627\u06CC \u0646\u0645\u0627\u062F\u06CC\u0646\u060C \u0631\u0648\u0634\u200C\u0647\u0627\u06CC \u0639\u062F\u062F\u06CC \u062F\u0631 \u067E\u0627\u06CC\u062A\u0648\u0646 \u0648 \u0645\u062A\u0644\u0628 \u0648 \u0628\u0631\u0631\u0633\u06CC \u0642\u0636\u0627\u06CC\u0627 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u06CC\u062F \u0645\u062F\u0644 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u0631\u0627 \u0627\u0632 \u0646\u0648\u0627\u0631 \u0628\u0627\u0644\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u06CC\u062F.",
    category: "model_update",
    publishedAt: "2026-12-05T14:30:00Z"
  },
  {
    id: "ann-3",
    titleEn: "Text-Only Academic Privacy Guarantee",
    titleFa: "\u062A\u0636\u0645\u06CC\u0646 \u062D\u0631\u06CC\u0645 \u062E\u0635\u0648\u0635\u06CC \u0648 \u0630\u062E\u06CC\u0631\u0647\u200C\u0633\u0627\u0632\u06CC \u0635\u0631\u0641\u0627\u064B \u0645\u062A\u0646\u06CC \u06AF\u0641\u062A\u06AF\u0648\u0647\u0627",
    bodyEn: "Per department governance rules, only plain-text prompts and responses are persisted in KV_STORE; no files or binary uploads are stored.",
    bodyFa: "\u0645\u0637\u0627\u0628\u0642 \u0642\u0648\u0627\u0646\u06CC\u0646 \u062D\u0631\u06CC\u0645 \u062E\u0635\u0648\u0635\u06CC \u062F\u0627\u0646\u0634\u06A9\u062F\u0647\u060C \u062A\u0646\u0647\u0627 \u0645\u062A\u0646 \u062E\u0627\u0644\u0635 \u067E\u0631\u0633\u0634 \u0648 \u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0647\u06CC\u0686 \u0641\u0627\u06CC\u0644 \u06CC\u0627 \u062A\u0635\u0648\u06CC\u0631 \u0628\u0627\u06CC\u0646\u0631\u06CC \u0646\u06AF\u0647\u062F\u0627\u0631\u06CC \u0646\u0645\u06CC\u200C\u06AF\u0631\u062F\u062F.",
    category: "system",
    publishedAt: "2026-12-09T11:15:00Z"
  }
];
function currentYearMonth(date = /* @__PURE__ */ new Date()) {
  return date.toISOString().slice(0, 7);
}
__name(currentYearMonth, "currentYearMonth");
function estimateTokens(text) {
  return Math.max(1, Math.ceil((text || "").length / 4));
}
__name(estimateTokens, "estimateTokens");
function isTrustedOrigin(request, env2) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    const forwardedHost = (request.headers.get("X-Forwarded-Host") || "").split(",")[0].trim();
    const hostHeader = (request.headers.get("Host") || "").trim();
    if (originUrl.origin === reqUrl.origin) return true;
    if (forwardedHost && originUrl.host === forwardedHost) return true;
    if (hostHeader && originUrl.host === hostHeader) return true;
    const allowedOrigin = readEnvString(env2, "ALLOWED_ORIGIN");
    if (allowedOrigin && originUrl.origin === allowedOrigin) return true;
  } catch {
    return false;
  }
  return false;
}
__name(isTrustedOrigin, "isTrustedOrigin");
function corsHeaders(request, env2) {
  const origin = request.headers.get("Origin");
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With"
  };
  if (origin && isTrustedOrigin(request, env2)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
    headers["Vary"] = "Origin";
  }
  return headers;
}
__name(corsHeaders, "corsHeaders");
function jsonResponse(data, status, request, env2, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request, env2),
      ...extraHeaders
    }
  });
}
__name(jsonResponse, "jsonResponse");
function kvMissingResponse(request, env2) {
  return jsonResponse(
    { ok: false, error: "KV_STORE is not bound in Cloudflare Settings > Bindings" },
    500,
    request,
    env2
  );
}
__name(kvMissingResponse, "kvMissingResponse");
function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  }
  return cookies;
}
__name(parseCookies, "parseCookies");
function base64UrlEncode(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(base64UrlEncode, "base64UrlEncode");
function base64UrlDecode(str) {
  const pad = "=".repeat((4 - str.length % 4) % 4);
  const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
__name(base64UrlDecode, "base64UrlDecode");
async function hashOtpCode(email, otp) {
  const input = new TextEncoder().encode(`${email.trim().toLowerCase()}:${otp.trim()}`);
  const digest = await crypto.subtle.digest("SHA-256", input);
  return base64UrlEncode(digest);
}
__name(hashOtpCode, "hashOtpCode");
async function getHmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
__name(getHmacKey, "getHmacKey");
async function signJwt(payload, secret, ttlSeconds = 60 * 60 * 24 * 7) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1e3);
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const encHeader = base64UrlEncode(new TextEncoder().encode(JSON.stringify(header)));
  const encBody = base64UrlEncode(new TextEncoder().encode(JSON.stringify(body)));
  const unsigned = `${encHeader}.${encBody}`;
  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${base64UrlEncode(sig)}`;
}
__name(signJwt, "signJwt");
async function verifyJwt(token, secret) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encHeader, encBody, encSig] = parts;
  try {
    const unsigned = `${encHeader}.${encBody}`;
    const key = await getHmacKey(secret);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlDecode(encSig),
      new TextEncoder().encode(unsigned)
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(encBody)));
    if (typeof payload.exp === "number" && payload.exp < Math.floor(Date.now() / 1e3)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
__name(verifyJwt, "verifyJwt");
async function sendOtpEmailViaResend(env2, email, otp, fetchImpl = fetch) {
  const apiKey = readEnvString(env2, "RESEND_API_KEY");
  if (!apiKey) {
    return {
      ok: false,
      status: 500,
      error: "RESEND_API_KEY is not configured in runtime env.",
      envKeys: Object.keys(env2 || {})
    };
  }
  const fromAddress = resolveEffectiveEmailFrom(env2);
  const departmentName = escapeHtml(
    readEnvString(env2, "UNIVERSITY_NAME_EN") || "Mathematics & Applications"
  );
  const res = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [email],
      subject: `Your Verification Code: ${otp}`,
      html: `
        <div style="font-family: sans-serif; max-width: 460px; margin: 0 auto; padding: 24px;">
          <h2 style="margin: 0 0 12px; color: #0f172a;">${departmentName}</h2>
          <p style="color: #475569; font-size: 14px;">Use this one-time verification code to sign in to EulerLab. It expires in 10 minutes.</p>
          <div style="margin: 24px 0; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #0f172a;">
            ${escapeHtml(otp)}
          </div>
          <p style="color: #94a3b8; font-size: 12px;">Text-only academic privacy policy active. If you did not request this code, ignore this email.</p>
        </div>
      `
    })
  });
  if (!res.ok) {
    const resendError = await res.text() || `Resend returned status ${res.status}`;
    return {
      ok: false,
      status: 502,
      error: resendError
    };
  }
  return {
    ok: true,
    status: 200,
    deliveryMode: "resend"
  };
}
__name(sendOtpEmailViaResend, "sendOtpEmailViaResend");
async function issueAndSendOtp(env2, email, phone, fetchImpl = fetch) {
  if (!env2.KV_STORE) {
    return {
      ok: false,
      status: 500,
      error: "KV_STORE is not bound in Cloudflare Settings > Bindings"
    };
  }
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  const otp = String(1e5 + arr[0] % 9e5);
  const otpHash = await hashOtpCode(email, otp);
  await env2.KV_STORE.put(`otp:${email}`, JSON.stringify({ otpHash, phone }), {
    expirationTtl: 600
  });
  const emailResult = await sendOtpEmailViaResend(env2, email, otp, fetchImpl);
  if (!emailResult.ok) {
    await env2.KV_STORE.delete(`otp:${email}`);
    return emailResult;
  }
  return emailResult;
}
__name(issueAndSendOtp, "issueAndSendOtp");
async function verifyHashedOtpInKv(kv, email, code) {
  const storedRaw = await kv.get(`otp:${email}`);
  if (!storedRaw) {
    return { valid: false, phone: "", error: "Verification code expired or not found." };
  }
  const stored = JSON.parse(storedRaw);
  const expectedHash = await hashOtpCode(email, code);
  if (stored.otpHash !== expectedHash) {
    return { valid: false, phone: "", error: "Incorrect verification code." };
  }
  await kv.delete(`otp:${email}`);
  return { valid: true, phone: stored.phone || "" };
}
__name(verifyHashedOtpInKv, "verifyHashedOtpInKv");
async function checkRateLimit(kv, key, limit = 30, windowSec = 60) {
  const bucket = `rl:${key}:${Math.floor(Date.now() / (windowSec * 1e3))}`;
  const current = Number(await kv.get(bucket) || "0");
  if (current >= limit) return false;
  await kv.put(bucket, String(current + 1), { expirationTtl: windowSec + 5 });
  return true;
}
__name(checkRateLimit, "checkRateLimit");
async function getOrReconcileKvQuota(kv, env2, userId) {
  const ym = currentYearMonth();
  const msgLimit = Number(readEnvString(env2, "MONTHLY_MESSAGE_LIMIT") || 300);
  const tokLimit = Number(readEnvString(env2, "MONTHLY_TOKEN_LIMIT") || 25e4);
  const key = `quota:${userId}`;
  const raw = await kv.get(key);
  if (!raw) {
    const fresh = {
      userId,
      periodYm: ym,
      messagesSent: 0,
      tokensUsed: 0,
      monthlyMessageLimit: msgLimit,
      monthlyTokenLimit: tokLimit,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    await kv.put(key, JSON.stringify(fresh));
    return fresh;
  }
  const parsed = JSON.parse(raw);
  if (parsed.periodYm !== ym) {
    const reset = {
      ...parsed,
      periodYm: ym,
      messagesSent: 0,
      tokensUsed: 0,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    await kv.put(key, JSON.stringify(reset));
    return reset;
  }
  return parsed;
}
__name(getOrReconcileKvQuota, "getOrReconcileKvQuota");
async function incrementKvQuota(kv, env2, userId, deltaMessages, deltaTokens) {
  const current = await getOrReconcileKvQuota(kv, env2, userId);
  const updated = {
    ...current,
    messagesSent: current.messagesSent + deltaMessages,
    tokensUsed: current.tokensUsed + deltaTokens,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  await kv.put(`quota:${userId}`, JSON.stringify(updated));
  return updated;
}
__name(incrementKvQuota, "incrementKvQuota");
async function upsertKvUser(kv, email, phone) {
  const normalized = email.trim().toLowerCase();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const existingId = await kv.get(`user_email:${normalized}`);
  if (existingId) {
    const rawUser = await kv.get(`user:${existingId}`);
    if (rawUser) {
      const user2 = JSON.parse(rawUser);
      user2.lastLoginAt = now;
      if (phone.trim()) user2.phone = phone.trim();
      await kv.put(`user:${user2.id}`, JSON.stringify(user2));
      return user2;
    }
  }
  const user = {
    id: crypto.randomUUID(),
    email: normalized,
    phone: phone.trim(),
    displayName: normalized.split("@")[0],
    preferredLang: "fa",
    preferredTheme: "light",
    createdAt: now,
    lastLoginAt: now
  };
  await kv.put(`user:${user.id}`, JSON.stringify(user));
  await kv.put(`user_email:${normalized}`, user.id);
  return user;
}
__name(upsertKvUser, "upsertKvUser");
async function callLlmStream(env2, modelId, messages, fetchImpl = fetch) {
  const baseUrl = readEnvString(env2, "LLM_BASE_URL");
  const apiKey = readEnvString(env2, "LLM_API_KEY");
  if (!baseUrl || !apiKey) {
    throw new Error("LLM_BASE_URL or LLM_API_KEY is not configured in Cloudflare Settings.");
  }
  const endpoint = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const resolvedModel = readEnvString(env2, "LLM_DEFAULT_MODEL") || modelId.trim() || "gpt-4o-mini";
  const systemMessages = messages.filter((m) => m.role === "system").slice(0, 1);
  const nonSystemMessages = messages.filter((m) => m.role !== "system").slice(-MAX_CHAT_HISTORY_MESSAGES);
  const boundedMessages = [...systemMessages, ...nonSystemMessages];
  return fetchImpl(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: resolvedModel,
      messages: boundedMessages,
      max_tokens: MAX_COMPLETION_TOKENS,
      stream: true
    })
  });
}
__name(callLlmStream, "callLlmStream");

// src/worker.ts
async function authenticateRequest(request, env2) {
  const jwtSecret = readEnvString(env2, "JWT_SECRET");
  if (!env2?.KV_STORE || !jwtSecret) return null;
  const authHeader = request.headers.get("Authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const cookies = parseCookies(request.headers.get("Cookie"));
  const token = bearerToken || cookies.eulerlab_session;
  if (!token) return null;
  const payload = await verifyJwt(token, jwtSecret);
  if (!payload || typeof payload.sub !== "string") return null;
  const raw = await env2.KV_STORE.get(`user:${payload.sub}`);
  return raw ? JSON.parse(raw) : null;
}
__name(authenticateRequest, "authenticateRequest");
function buildSessionCookie(token, request) {
  const url = new URL(request.url);
  const isSecureContext = url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const parts = [
    `eulerlab_session=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "Max-Age=604800"
  ];
  if (isSecureContext) {
    parts.push("Secure", "SameSite=None", "Partitioned");
  } else {
    parts.push("SameSite=Lax");
  }
  return parts.join("; ");
}
__name(buildSessionCookie, "buildSessionCookie");
function buildClearSessionCookie(request) {
  const url = new URL(request.url);
  const isSecureContext = url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const parts = ["eulerlab_session=", "HttpOnly", "Path=/", "Max-Age=0"];
  if (isSecureContext) {
    parts.push("Secure", "SameSite=None", "Partitioned");
  } else {
    parts.push("SameSite=Lax");
  }
  return parts.join("; ");
}
__name(buildClearSessionCookie, "buildClearSessionCookie");
async function sha256Short(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < 16; i++) hex += bytes[i].toString(16).padStart(2, "0");
  return hex;
}
__name(sha256Short, "sha256Short");
var worker_default = {
  async fetch(request, env2, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (!path.startsWith("/api/")) {
      if (env2.ASSETS) {
        return env2.ASSETS.fetch(request);
      }
      return new Response("ASSETS binding not configured.", { status: 404 });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env2) });
    }
    if (path === "/api/health" && request.method === "GET") {
      const resendKey = readEnvString(env2, "RESEND_API_KEY");
      const jwtSecret = readEnvString(env2, "JWT_SECRET");
      const llmBaseUrl = readEnvString(env2, "LLM_BASE_URL");
      const llmApiKey = readEnvString(env2, "LLM_API_KEY");
      const defaultModel = readEnvString(env2, "LLM_DEFAULT_MODEL") || FREE_WORKERS_MODELS[0].id;
      return jsonResponse(
        {
          ok: true,
          runtime: "workerd",
          hasKV: !!env2?.KV_STORE,
          hasResendKey: !!resendKey,
          hasJwtSecret: !!jwtSecret,
          hasLlmBaseUrl: !!llmBaseUrl,
          hasLlmApiKey: !!llmApiKey,
          effectiveEmailFrom: resolveEffectiveEmailFrom(env2),
          defaultModel,
          envKeys: Object.keys(env2 || {}),
          service: "university-ai-mathmatics",
          month: currentYearMonth()
        },
        200,
        request,
        env2
      );
    }
    if (!env2?.KV_STORE) {
      return kvMissingResponse(request, env2);
    }
    const kv = env2.KV_STORE;
    const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && !isTrustedOrigin(request, env2)) {
      return jsonResponse({ ok: false, error: "Untrusted request origin." }, 403, request, env2);
    }
    try {
      if (path === "/api/models" && request.method === "GET") {
        return jsonResponse({ models: FREE_WORKERS_MODELS }, 200, request, env2);
      }
      if ((path === "/api/auth/send-otp" || path === "/api/auth/request-otp") && request.method === "POST") {
        const allowed = await checkRateLimit(kv, `otp:${clientIp}`, 10, 300);
        if (!allowed) {
          return jsonResponse(
            { ok: false, error: "Too many OTP requests. Please wait a few minutes." },
            429,
            request,
            env2
          );
        }
        const body = await request.json();
        const email = String(body.email || "").trim().toLowerCase();
        const phone = String(body.phone || "").trim().slice(0, 32);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonResponse(
            { ok: false, error: "Please enter a valid academic email address." },
            400,
            request,
            env2
          );
        }
        const result = await issueAndSendOtp(env2, email, phone);
        if (!result.ok) {
          return jsonResponse(
            {
              ok: false,
              error: result.error,
              ...result.envKeys ? { envKeys: result.envKeys } : {}
            },
            result.status,
            request,
            env2
          );
        }
        return jsonResponse(
          { ok: true, deliveryMode: "resend", message: "Verification code sent to your email." },
          200,
          request,
          env2
        );
      }
      if (path === "/api/auth/verify-otp" && request.method === "POST") {
        const allowed = await checkRateLimit(kv, `verify:${clientIp}`, 20, 300);
        if (!allowed) {
          return jsonResponse(
            { ok: false, error: "Too many verification attempts. Please wait a few minutes." },
            429,
            request,
            env2
          );
        }
        const jwtSecret = readEnvString(env2, "JWT_SECRET");
        if (!jwtSecret) {
          return jsonResponse(
            {
              ok: false,
              error: "JWT_SECRET is not configured in runtime env.",
              envKeys: Object.keys(env2 || {})
            },
            500,
            request,
            env2
          );
        }
        const body = await request.json();
        const email = String(body.email || "").trim().toLowerCase();
        const code = String(body.code || "").trim();
        if (!email || !/^\d{6}$/.test(code)) {
          return jsonResponse(
            { ok: false, error: "Invalid email or 6-digit verification code." },
            400,
            request,
            env2
          );
        }
        const verified = await verifyHashedOtpInKv(kv, email, code);
        if (!verified.valid) {
          return jsonResponse({ ok: false, error: verified.error }, 401, request, env2);
        }
        const user2 = await upsertKvUser(kv, email, verified.phone);
        await getOrReconcileKvQuota(kv, env2, user2.id);
        const token = await signJwt({ sub: user2.id, email: user2.email }, jwtSecret);
        const cookie = buildSessionCookie(token, request);
        return jsonResponse({ ok: true, user: user2 }, 200, request, env2, { "Set-Cookie": cookie });
      }
      if (path === "/api/auth/logout" && request.method === "POST") {
        const clearCookie = buildClearSessionCookie(request);
        return jsonResponse({ ok: true }, 200, request, env2, { "Set-Cookie": clearCookie });
      }
      if (path === "/api/auth/me" && request.method === "GET") {
        const user2 = await authenticateRequest(request, env2);
        if (!user2) {
          return jsonResponse({ authenticated: false, user: null }, 200, request, env2);
        }
        return jsonResponse({ authenticated: true, user: user2 }, 200, request, env2);
      }
      if (path === "/api/announcements" && request.method === "GET") {
        const raw = await kv.get("announcements:list");
        if (!raw) {
          const payload = JSON.stringify(DEFAULT_ANNOUNCEMENTS);
          await kv.put("announcements:list", payload);
          return jsonResponse({ announcements: DEFAULT_ANNOUNCEMENTS }, 200, request, env2);
        }
        return jsonResponse({ announcements: JSON.parse(raw) }, 200, request, env2);
      }
      const user = await authenticateRequest(request, env2);
      if (!user) {
        return jsonResponse({ ok: false, error: "Authentication required." }, 401, request, env2);
      }
      if (path === "/api/preferences" && request.method === "POST") {
        const body = await request.json();
        if (body.preferredLang === "fa" || body.preferredLang === "en") {
          user.preferredLang = body.preferredLang;
        }
        if (body.preferredTheme === "light" || body.preferredTheme === "dark" || body.preferredTheme === "christmas") {
          user.preferredTheme = body.preferredTheme;
        }
        await kv.put(`user:${user.id}`, JSON.stringify(user));
        return jsonResponse({ user }, 200, request, env2);
      }
      if (path === "/api/usage" && request.method === "GET") {
        const quota = await getOrReconcileKvQuota(kv, env2, user.id);
        return jsonResponse({ quota }, 200, request, env2);
      }
      if (path === "/api/chats" && request.method === "GET") {
        const raw = await kv.get(`chats:${user.id}`);
        const chats = raw ? JSON.parse(raw) : [];
        return jsonResponse({ chats }, 200, request, env2);
      }
      const chatMsgMatch = path.match(/^\/api\/chats\/([^/]+)\/messages$/);
      if (chatMsgMatch && request.method === "GET") {
        const chatId = chatMsgMatch[1];
        const rawMsgs = await kv.get(`messages:${user.id}:${chatId}`);
        if (!rawMsgs) return jsonResponse({ error: "Chat not found." }, 404, request, env2);
        return jsonResponse({ messages: JSON.parse(rawMsgs) }, 200, request, env2);
      }
      const chatDelMatch = path.match(/^\/api\/chats\/([^/]+)$/);
      if (chatDelMatch && request.method === "DELETE") {
        const chatId = chatDelMatch[1];
        const raw = await kv.get(`chats:${user.id}`);
        const chats = raw ? JSON.parse(raw) : [];
        const updated = chats.filter((c) => c.id !== chatId);
        await kv.put(`chats:${user.id}`, JSON.stringify(updated));
        await kv.delete(`messages:${user.id}:${chatId}`);
        return jsonResponse({ ok: true }, 200, request, env2);
      }
      if ((path === "/api/chat" || path === "/api/chat/stream") && request.method === "POST") {
        const allowed = await checkRateLimit(kv, `chat:${user.id}`, 25, 60);
        if (!allowed) {
          return jsonResponse(
            { ok: false, error: "Rate limit exceeded. Please pause briefly." },
            429,
            request,
            env2
          );
        }
        const body = await request.json();
        if (body.files || body.images || body.attachments || body.binary) {
          return jsonResponse(
            {
              ok: false,
              error: "Text-only privacy policy: binary files and images cannot be processed or stored."
            },
            400,
            request,
            env2
          );
        }
        const promptText = typeof body.prompt === "string" ? body.prompt.trim() : "";
        if (!promptText) {
          return jsonResponse({ ok: false, error: "Prompt text is required." }, 400, request, env2);
        }
        const quota = await getOrReconcileKvQuota(kv, env2, user.id);
        if (quota.messagesSent >= quota.monthlyMessageLimit || quota.tokensUsed >= quota.monthlyTokenLimit) {
          return jsonResponse(
            { ok: false, error: "Monthly academic quota reached. Resets on the 1st of next month." },
            429,
            request,
            env2
          );
        }
        const requestedModel = readEnvString(env2, "LLM_DEFAULT_MODEL") || (typeof body.modelId === "string" ? body.modelId.trim() : "") || FREE_WORKERS_MODELS[0].id;
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const rawChats = await kv.get(`chats:${user.id}`);
        const chats = rawChats ? JSON.parse(rawChats) : [];
        let chatId = typeof body.chatId === "string" && body.chatId ? body.chatId : "";
        let chatObj = chats.find((c) => c.id === chatId);
        if (!chatObj) {
          chatId = crypto.randomUUID();
          chatObj = {
            id: chatId,
            userId: user.id,
            title: promptText.slice(0, 64),
            modelId: requestedModel,
            createdAt: now,
            updatedAt: now
          };
          chats.unshift(chatObj);
        } else {
          chatObj.modelId = requestedModel;
          chatObj.updatedAt = now;
        }
        await kv.put(`chats:${user.id}`, JSON.stringify(chats.slice(0, 50)));
        const rawMsgs = await kv.get(`messages:${user.id}:${chatId}`);
        const msgList = rawMsgs ? JSON.parse(rawMsgs) : [];
        const userTokens = estimateTokens(promptText);
        const userMsg = {
          id: crypto.randomUUID(),
          chatId,
          userId: user.id,
          role: "user",
          contentText: promptText,
          modelId: requestedModel,
          estimatedTokens: userTokens,
          createdAt: now
        };
        msgList.push(userMsg);
        await kv.put(`messages:${user.id}:${chatId}`, JSON.stringify(msgList));
        const promptCacheKey = `prompt_cache:${await sha256Short(`${requestedModel}:${promptText}`)}`;
        const cachedReply = msgList.length === 1 ? await kv.get(promptCacheKey) : null;
        if (cachedReply) {
          const encoder2 = new TextEncoder();
          const assistantTokens = estimateTokens(cachedReply);
          const assistantMsg = {
            id: crypto.randomUUID(),
            chatId,
            userId: user.id,
            role: "assistant",
            contentText: cachedReply,
            modelId: requestedModel,
            estimatedTokens: assistantTokens,
            createdAt: (/* @__PURE__ */ new Date()).toISOString()
          };
          msgList.push(assistantMsg);
          await kv.put(`messages:${user.id}:${chatId}`, JSON.stringify(msgList));
          const updatedQuota = await incrementKvQuota(
            kv,
            env2,
            user.id,
            1,
            userTokens + assistantTokens
          );
          const sseBody = [
            `data: ${JSON.stringify({ type: "meta", chatId, chatTitle: chatObj.title, cached: true })}

`,
            `data: ${JSON.stringify({ type: "delta", text: cachedReply })}

`,
            `data: ${JSON.stringify({ type: "done", chatId, quota: updatedQuota, cached: true })}

`
          ].join("");
          return new Response(encoder2.encode(sseBody), {
            status: 200,
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache",
              ...corsHeaders(request, env2)
            }
          });
        }
        const llmBaseUrl = readEnvString(env2, "LLM_BASE_URL");
        const llmApiKey = readEnvString(env2, "LLM_API_KEY");
        if (!llmBaseUrl || !llmApiKey) {
          const missingVariables = [];
          if (!llmBaseUrl) missingVariables.push("LLM_BASE_URL");
          if (!llmApiKey) missingVariables.push("LLM_API_KEY");
          return jsonResponse(
            {
              ok: false,
              error: `${missingVariables.join(" and ")} not configured in runtime env.`,
              envKeys: Object.keys(env2 || {})
            },
            500,
            request,
            env2
          );
        }
        const aiMessages = [
          { role: "system", content: ACADEMIC_SYSTEM_PROMPT },
          ...msgList.slice(-MAX_CHAT_HISTORY_MESSAGES).map((m) => ({ role: m.role, content: m.contentText }))
        ];
        const llmResponse = await callLlmStream(env2, requestedModel, aiMessages);
        if (!llmResponse.ok || !llmResponse.body) {
          const errText = await llmResponse.text() || `Upstream LLM error ${llmResponse.status}`;
          return jsonResponse({ ok: false, error: errText }, 502, request, env2);
        }
        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        let fullReply = "";
        const { readable, writable } = new TransformStream();
        const writer = writable.getWriter();
        const upstreamBody = llmResponse.body;
        ctx.waitUntil(
          (async () => {
            try {
              await writer.write(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "meta", chatId, chatTitle: chatObj.title })}

`
                )
              );
              const reader = upstreamBody.getReader();
              let buffer = "";
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";
                for (const line of lines) {
                  if (!line.startsWith("data:")) continue;
                  const payloadStr = line.slice(5).trim();
                  if (payloadStr === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(payloadStr);
                    const token = parsed.response || parsed.choices?.[0]?.delta?.content || "";
                    if (token) {
                      fullReply += token;
                      await writer.write(
                        encoder.encode(`data: ${JSON.stringify({ type: "delta", text: token })}

`)
                      );
                    }
                  } catch {
                  }
                }
              }
              const assistantTokens = estimateTokens(fullReply);
              const assistantMsg = {
                id: crypto.randomUUID(),
                chatId,
                userId: user.id,
                role: "assistant",
                contentText: fullReply,
                modelId: requestedModel,
                estimatedTokens: assistantTokens,
                createdAt: (/* @__PURE__ */ new Date()).toISOString()
              };
              msgList.push(assistantMsg);
              await kv.put(`messages:${user.id}:${chatId}`, JSON.stringify(msgList));
              if (fullReply.trim()) {
                await kv.put(promptCacheKey, fullReply, { expirationTtl: 3600 });
              }
              const updatedQuota = await incrementKvQuota(
                kv,
                env2,
                user.id,
                1,
                userTokens + assistantTokens
              );
              await writer.write(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "done", chatId, quota: updatedQuota })}

`
                )
              );
            } catch (err) {
              const message = err instanceof Error ? err.message : "Streaming failed.";
              await writer.write(
                encoder.encode(`data: ${JSON.stringify({ type: "error", error: message })}

`)
              );
            } finally {
              await writer.close();
            }
          })()
        );
        return new Response(readable, {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache",
            ...corsHeaders(request, env2)
          }
        });
      }
      if (path === "/api/tickets" && request.method === "GET") {
        const raw = await kv.get(`tickets:${user.id}`);
        const tickets = raw ? JSON.parse(raw) : [];
        return jsonResponse({ tickets }, 200, request, env2);
      }
      if (path === "/api/tickets" && request.method === "POST") {
        const body = await request.json();
        const subject = String(body.subject || "").trim();
        const category = String(body.category || "academic_feedback").trim();
        const description = String(body.description || "").trim();
        const allowedCategories = [
          "proof_bug",
          "account",
          "feature_request",
          "academic_feedback"
        ];
        if (!subject || !description || !allowedCategories.includes(category)) {
          return jsonResponse(
            { ok: false, error: "Subject, valid category, and description are required." },
            400,
            request,
            env2
          );
        }
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const ticket = {
          id: crypto.randomUUID(),
          userId: user.id,
          subject: subject.slice(0, 140),
          category,
          description: description.slice(0, 3e3),
          status: "open",
          adminReply: "",
          createdAt: now,
          updatedAt: now
        };
        const raw = await kv.get(`tickets:${user.id}`);
        const tickets = raw ? JSON.parse(raw) : [];
        tickets.unshift(ticket);
        await kv.put(`tickets:${user.id}`, JSON.stringify(tickets.slice(0, 50)));
        return jsonResponse({ ticket }, 201, request, env2);
      }
      return jsonResponse({ ok: false, error: "Not Found" }, 404, request, env2);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Internal Server Error";
      return jsonResponse({ ok: false, error: msg }, 500, request, env2);
    }
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-RcvMhb/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env2, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-RcvMhb/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
