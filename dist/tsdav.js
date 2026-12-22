//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, { get: (a, b) => (typeof require !== "undefined" ? require : a)[b] }) : x)(function(x) {
	if (typeof require !== "undefined") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + x + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
});
//#endregion
//#region node_modules/.pnpm/ms@2.1.3/node_modules/ms/index.js
var require_ms = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* Helpers.
	*/
	var s = 1e3;
	var m = s * 60;
	var h = m * 60;
	var d = h * 24;
	var w = d * 7;
	var y = d * 365.25;
	/**
	* Parse or format the given `val`.
	*
	* Options:
	*
	*  - `long` verbose formatting [false]
	*
	* @param {String|Number} val
	* @param {Object} [options]
	* @throws {Error} throw an error if val is not a non-empty string or a number
	* @return {String|Number}
	* @api public
	*/
	module.exports = function(val, options) {
		options = options || {};
		var type = typeof val;
		if (type === "string" && val.length > 0) return parse(val);
		else if (type === "number" && isFinite(val)) return options.long ? fmtLong(val) : fmtShort(val);
		throw new Error("val is not a non-empty string or a valid number. val=" + JSON.stringify(val));
	};
	/**
	* Parse the given `str` and return milliseconds.
	*
	* @param {String} str
	* @return {Number}
	* @api private
	*/
	function parse(str) {
		str = String(str);
		if (str.length > 100) return;
		var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(str);
		if (!match) return;
		var n = parseFloat(match[1]);
		switch ((match[2] || "ms").toLowerCase()) {
			case "years":
			case "year":
			case "yrs":
			case "yr":
			case "y": return n * y;
			case "weeks":
			case "week":
			case "w": return n * w;
			case "days":
			case "day":
			case "d": return n * d;
			case "hours":
			case "hour":
			case "hrs":
			case "hr":
			case "h": return n * h;
			case "minutes":
			case "minute":
			case "mins":
			case "min":
			case "m": return n * m;
			case "seconds":
			case "second":
			case "secs":
			case "sec":
			case "s": return n * s;
			case "milliseconds":
			case "millisecond":
			case "msecs":
			case "msec":
			case "ms": return n;
			default: return;
		}
	}
	/**
	* Short format for `ms`.
	*
	* @param {Number} ms
	* @return {String}
	* @api private
	*/
	function fmtShort(ms) {
		var msAbs = Math.abs(ms);
		if (msAbs >= d) return Math.round(ms / d) + "d";
		if (msAbs >= h) return Math.round(ms / h) + "h";
		if (msAbs >= m) return Math.round(ms / m) + "m";
		if (msAbs >= s) return Math.round(ms / s) + "s";
		return ms + "ms";
	}
	/**
	* Long format for `ms`.
	*
	* @param {Number} ms
	* @return {String}
	* @api private
	*/
	function fmtLong(ms) {
		var msAbs = Math.abs(ms);
		if (msAbs >= d) return plural(ms, msAbs, d, "day");
		if (msAbs >= h) return plural(ms, msAbs, h, "hour");
		if (msAbs >= m) return plural(ms, msAbs, m, "minute");
		if (msAbs >= s) return plural(ms, msAbs, s, "second");
		return ms + " ms";
	}
	/**
	* Pluralization helper.
	*/
	function plural(ms, msAbs, n, name) {
		var isPlural = msAbs >= n * 1.5;
		return Math.round(ms / n) + " " + name + (isPlural ? "s" : "");
	}
}));
//#endregion
//#region node_modules/.pnpm/debug@4.4.3/node_modules/debug/src/common.js
var require_common = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* This is the common logic for both the Node.js and web browser
	* implementations of `debug()`.
	*/
	function setup(env) {
		createDebug.debug = createDebug;
		createDebug.default = createDebug;
		createDebug.coerce = coerce;
		createDebug.disable = disable;
		createDebug.enable = enable;
		createDebug.enabled = enabled;
		createDebug.humanize = require_ms();
		createDebug.destroy = destroy;
		Object.keys(env).forEach((key) => {
			createDebug[key] = env[key];
		});
		/**
		* The currently active debug mode names, and names to skip.
		*/
		createDebug.names = [];
		createDebug.skips = [];
		/**
		* Map of special "%n" handling functions, for the debug "format" argument.
		*
		* Valid key names are a single, lower or upper-case letter, i.e. "n" and "N".
		*/
		createDebug.formatters = {};
		/**
		* Selects a color for a debug namespace
		* @param {String} namespace The namespace string for the debug instance to be colored
		* @return {Number|String} An ANSI color code for the given namespace
		* @api private
		*/
		function selectColor(namespace) {
			let hash = 0;
			for (let i = 0; i < namespace.length; i++) {
				hash = (hash << 5) - hash + namespace.charCodeAt(i);
				hash |= 0;
			}
			return createDebug.colors[Math.abs(hash) % createDebug.colors.length];
		}
		createDebug.selectColor = selectColor;
		/**
		* Create a debugger with the given `namespace`.
		*
		* @param {String} namespace
		* @return {Function}
		* @api public
		*/
		function createDebug(namespace) {
			let prevTime;
			let enableOverride = null;
			let namespacesCache;
			let enabledCache;
			function debug(...args) {
				if (!debug.enabled) return;
				const self = debug;
				const curr = Number(/* @__PURE__ */ new Date());
				self.diff = curr - (prevTime || curr);
				self.prev = prevTime;
				self.curr = curr;
				prevTime = curr;
				args[0] = createDebug.coerce(args[0]);
				if (typeof args[0] !== "string") args.unshift("%O");
				let index = 0;
				args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
					if (match === "%%") return "%";
					index++;
					const formatter = createDebug.formatters[format];
					if (typeof formatter === "function") {
						const val = args[index];
						match = formatter.call(self, val);
						args.splice(index, 1);
						index--;
					}
					return match;
				});
				createDebug.formatArgs.call(self, args);
				(self.log || createDebug.log).apply(self, args);
			}
			debug.namespace = namespace;
			debug.useColors = createDebug.useColors();
			debug.color = createDebug.selectColor(namespace);
			debug.extend = extend;
			debug.destroy = createDebug.destroy;
			Object.defineProperty(debug, "enabled", {
				enumerable: true,
				configurable: false,
				get: () => {
					if (enableOverride !== null) return enableOverride;
					if (namespacesCache !== createDebug.namespaces) {
						namespacesCache = createDebug.namespaces;
						enabledCache = createDebug.enabled(namespace);
					}
					return enabledCache;
				},
				set: (v) => {
					enableOverride = v;
				}
			});
			if (typeof createDebug.init === "function") createDebug.init(debug);
			return debug;
		}
		function extend(namespace, delimiter) {
			const newDebug = createDebug(this.namespace + (typeof delimiter === "undefined" ? ":" : delimiter) + namespace);
			newDebug.log = this.log;
			return newDebug;
		}
		/**
		* Enables a debug mode by namespaces. This can include modes
		* separated by a colon and wildcards.
		*
		* @param {String} namespaces
		* @api public
		*/
		function enable(namespaces) {
			createDebug.save(namespaces);
			createDebug.namespaces = namespaces;
			createDebug.names = [];
			createDebug.skips = [];
			const split = (typeof namespaces === "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
			for (const ns of split) if (ns[0] === "-") createDebug.skips.push(ns.slice(1));
			else createDebug.names.push(ns);
		}
		/**
		* Checks if the given string matches a namespace template, honoring
		* asterisks as wildcards.
		*
		* @param {String} search
		* @param {String} template
		* @return {Boolean}
		*/
		function matchesTemplate(search, template) {
			let searchIndex = 0;
			let templateIndex = 0;
			let starIndex = -1;
			let matchIndex = 0;
			while (searchIndex < search.length) if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*")) {
				if (template[templateIndex] === "*") {
					starIndex = templateIndex;
					matchIndex = searchIndex;
					templateIndex++;
				} else {
					searchIndex++;
					templateIndex++;
				}
			} else if (starIndex !== -1) {
				templateIndex = starIndex + 1;
				matchIndex++;
				searchIndex = matchIndex;
			} else return false;
			while (templateIndex < template.length && template[templateIndex] === "*") templateIndex++;
			return templateIndex === template.length;
		}
		/**
		* Disable debug output.
		*
		* @return {String} namespaces
		* @api public
		*/
		function disable() {
			const namespaces = [...createDebug.names, ...createDebug.skips.map((namespace) => "-" + namespace)].join(",");
			createDebug.enable("");
			return namespaces;
		}
		/**
		* Returns true if the given mode name is enabled, false otherwise.
		*
		* @param {String} name
		* @return {Boolean}
		* @api public
		*/
		function enabled(name) {
			for (const skip of createDebug.skips) if (matchesTemplate(name, skip)) return false;
			for (const ns of createDebug.names) if (matchesTemplate(name, ns)) return true;
			return false;
		}
		/**
		* Coerce `val`.
		*
		* @param {Mixed} val
		* @return {Mixed}
		* @api private
		*/
		function coerce(val) {
			if (val instanceof Error) return val.stack || val.message;
			return val;
		}
		/**
		* XXX DO NOT USE. This is a temporary stub function.
		* XXX It WILL be removed in the next major release.
		*/
		function destroy() {
			console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
		}
		createDebug.enable(createDebug.load());
		return createDebug;
	}
	module.exports = setup;
}));
//#endregion
//#region src/consts.ts
var import_browser = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* This is the web browser implementation of `debug()`.
	*/
	exports.formatArgs = formatArgs;
	exports.save = save;
	exports.load = load;
	exports.useColors = useColors;
	exports.storage = localstorage();
	exports.destroy = (() => {
		let warned = false;
		return () => {
			if (!warned) {
				warned = true;
				console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
			}
		};
	})();
	/**
	* Colors.
	*/
	exports.colors = [
		"#0000CC",
		"#0000FF",
		"#0033CC",
		"#0033FF",
		"#0066CC",
		"#0066FF",
		"#0099CC",
		"#0099FF",
		"#00CC00",
		"#00CC33",
		"#00CC66",
		"#00CC99",
		"#00CCCC",
		"#00CCFF",
		"#3300CC",
		"#3300FF",
		"#3333CC",
		"#3333FF",
		"#3366CC",
		"#3366FF",
		"#3399CC",
		"#3399FF",
		"#33CC00",
		"#33CC33",
		"#33CC66",
		"#33CC99",
		"#33CCCC",
		"#33CCFF",
		"#6600CC",
		"#6600FF",
		"#6633CC",
		"#6633FF",
		"#66CC00",
		"#66CC33",
		"#9900CC",
		"#9900FF",
		"#9933CC",
		"#9933FF",
		"#99CC00",
		"#99CC33",
		"#CC0000",
		"#CC0033",
		"#CC0066",
		"#CC0099",
		"#CC00CC",
		"#CC00FF",
		"#CC3300",
		"#CC3333",
		"#CC3366",
		"#CC3399",
		"#CC33CC",
		"#CC33FF",
		"#CC6600",
		"#CC6633",
		"#CC9900",
		"#CC9933",
		"#CCCC00",
		"#CCCC33",
		"#FF0000",
		"#FF0033",
		"#FF0066",
		"#FF0099",
		"#FF00CC",
		"#FF00FF",
		"#FF3300",
		"#FF3333",
		"#FF3366",
		"#FF3399",
		"#FF33CC",
		"#FF33FF",
		"#FF6600",
		"#FF6633",
		"#FF9900",
		"#FF9933",
		"#FFCC00",
		"#FFCC33"
	];
	/**
	* Currently only WebKit-based Web Inspectors, Firefox >= v31,
	* and the Firebug extension (any Firefox version) are known
	* to support "%c" CSS customizations.
	*
	* TODO: add a `localStorage` variable to explicitly enable/disable colors
	*/
	function useColors() {
		if (typeof window !== "undefined" && window.process && (window.process.type === "renderer" || window.process.__nwjs)) return true;
		if (typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/)) return false;
		let m;
		return typeof document !== "undefined" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || typeof window !== "undefined" && window.console && (window.console.firebug || window.console.exception && window.console.table) || typeof navigator !== "undefined" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
	}
	/**
	* Colorize log arguments if enabled.
	*
	* @api public
	*/
	function formatArgs(args) {
		args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module.exports.humanize(this.diff);
		if (!this.useColors) return;
		const c = "color: " + this.color;
		args.splice(1, 0, c, "color: inherit");
		let index = 0;
		let lastC = 0;
		args[0].replace(/%[a-zA-Z%]/g, (match) => {
			if (match === "%%") return;
			index++;
			if (match === "%c") lastC = index;
		});
		args.splice(lastC, 0, c);
	}
	/**
	* Invokes `console.debug()` when available.
	* No-op when `console.debug` is not a "function".
	* If `console.debug` is not available, falls back
	* to `console.log`.
	*
	* @api public
	*/
	exports.log = console.debug || console.log || (() => {});
	/**
	* Save `namespaces`.
	*
	* @param {String} namespaces
	* @api private
	*/
	function save(namespaces) {
		try {
			if (namespaces) exports.storage.setItem("debug", namespaces);
			else exports.storage.removeItem("debug");
		} catch (error) {}
	}
	/**
	* Load `namespaces`.
	*
	* @return {String} returns the previously persisted debug modes
	* @api private
	*/
	function load() {
		let r;
		try {
			r = exports.storage.getItem("debug") || exports.storage.getItem("DEBUG");
		} catch (error) {}
		if (!r && typeof process !== "undefined" && "env" in process) r = process.env.DEBUG;
		return r;
	}
	/**
	* Localstorage attempts to return the localstorage.
	*
	* This is necessary because safari throws
	* when a user disables cookies/localstorage
	* and you attempt to access it.
	*
	* @return {LocalStorage}
	* @api private
	*/
	function localstorage() {
		try {
			return localStorage;
		} catch (error) {}
	}
	module.exports = require_common()(exports);
	const { formatters } = module.exports;
	/**
	* Map %j to `JSON.stringify()`, since no Web Inspectors do that by default.
	*/
	formatters.j = function(v) {
		try {
			return JSON.stringify(v);
		} catch (error) {
			return "[UnexpectedJSONParseError]: " + error.message;
		}
	};
})))());
let DAVNamespace = /* @__PURE__ */ function(DAVNamespace) {
	DAVNamespace["CALENDAR_SERVER"] = "http://calendarserver.org/ns/";
	DAVNamespace["CALDAV_APPLE"] = "http://apple.com/ns/ical/";
	DAVNamespace["CALDAV"] = "urn:ietf:params:xml:ns:caldav";
	DAVNamespace["CARDDAV"] = "urn:ietf:params:xml:ns:carddav";
	DAVNamespace["DAV"] = "DAV:";
	return DAVNamespace;
}({});
const DAVAttributeMap = {
	["urn:ietf:params:xml:ns:caldav"]: "xmlns:c",
	["urn:ietf:params:xml:ns:carddav"]: "xmlns:card",
	["http://calendarserver.org/ns/"]: "xmlns:cs",
	["http://apple.com/ns/ical/"]: "xmlns:ca",
	["DAV:"]: "xmlns:d"
};
let DAVNamespaceShort = /* @__PURE__ */ function(DAVNamespaceShort) {
	DAVNamespaceShort["CALDAV"] = "c";
	DAVNamespaceShort["CARDDAV"] = "card";
	DAVNamespaceShort["CALENDAR_SERVER"] = "cs";
	DAVNamespaceShort["CALDAV_APPLE"] = "ca";
	DAVNamespaceShort["DAV"] = "d";
	return DAVNamespaceShort;
}({});
let ICALObjects = /* @__PURE__ */ function(ICALObjects) {
	ICALObjects["VEVENT"] = "VEVENT";
	ICALObjects["VTODO"] = "VTODO";
	ICALObjects["VJOURNAL"] = "VJOURNAL";
	ICALObjects["VFREEBUSY"] = "VFREEBUSY";
	ICALObjects["VTIMEZONE"] = "VTIMEZONE";
	ICALObjects["VALARM"] = "VALARM";
	return ICALObjects;
}({});
//#endregion
//#region node_modules/.pnpm/sax@1.6.1/node_modules/sax/lib/sax.js
var require_sax = /* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	(function(sax) {
		sax.parser = function(strict, opt) {
			return new SAXParser(strict, opt);
		};
		sax.SAXParser = SAXParser;
		sax.SAXStream = SAXStream;
		sax.createStream = createStream;
		sax.MAX_BUFFER_LENGTH = 65536;
		var buffers = [
			"comment",
			"sgmlDecl",
			"textNode",
			"tagName",
			"doctype",
			"procInstName",
			"procInstBody",
			"entity",
			"attribName",
			"attribValue",
			"cdata",
			"script"
		];
		sax.EVENTS = [
			"text",
			"processinginstruction",
			"sgmldeclaration",
			"doctype",
			"comment",
			"opentagstart",
			"attribute",
			"opentag",
			"closetag",
			"opencdata",
			"cdata",
			"closecdata",
			"error",
			"end",
			"ready",
			"script",
			"opennamespace",
			"closenamespace"
		];
		function SAXParser(strict, opt) {
			if (!(this instanceof SAXParser)) return new SAXParser(strict, opt);
			var parser = this;
			clearBuffers(parser);
			parser.q = parser.c = "";
			parser.bufferCheckPosition = sax.MAX_BUFFER_LENGTH;
			parser.encoding = null;
			parser.opt = opt || {};
			parser.opt.lowercase = parser.opt.lowercase || parser.opt.lowercasetags;
			parser.looseCase = parser.opt.lowercase ? "toLowerCase" : "toUpperCase";
			parser.opt.maxEntityCount = parser.opt.maxEntityCount || 512;
			parser.opt.maxEntityDepth = parser.opt.maxEntityDepth || 4;
			parser.entityCount = parser.entityDepth = 0;
			parser.tags = [];
			parser.closed = parser.closedRoot = parser.sawRoot = false;
			parser.tag = parser.error = null;
			parser.strict = !!strict;
			parser.noscript = !!(strict || parser.opt.noscript);
			parser.state = S.BEGIN;
			parser.strictEntities = parser.opt.strictEntities;
			parser.ENTITIES = parser.strictEntities ? Object.create(sax.XML_ENTITIES) : Object.create(sax.ENTITIES);
			parser.attribList = [];
			if (parser.opt.xmlns) parser.ns = Object.create(rootNS);
			if (parser.opt.unquotedAttributeValues === void 0) parser.opt.unquotedAttributeValues = !strict;
			parser.trackPosition = parser.opt.position !== false;
			if (parser.trackPosition) parser.position = parser.line = parser.column = 0;
			emit(parser, "onready");
		}
		if (!Object.create) Object.create = function(o) {
			function F() {}
			F.prototype = o;
			return new F();
		};
		if (!Object.keys) Object.keys = function(o) {
			var a = [];
			for (var i in o) if (o.hasOwnProperty(i)) a.push(i);
			return a;
		};
		function checkBufferLength(parser) {
			var maxAllowed = Math.max(sax.MAX_BUFFER_LENGTH, 10);
			var maxActual = 0;
			for (var i = 0, l = buffers.length; i < l; i++) {
				var len = parser[buffers[i]].length;
				if (len > maxAllowed) switch (buffers[i]) {
					case "textNode":
						closeText(parser);
						break;
					case "cdata":
						emitNode(parser, "oncdata", parser.cdata);
						parser.cdata = "";
						break;
					case "script":
						emitNode(parser, "onscript", parser.script);
						parser.script = "";
						break;
					default: error(parser, "Max buffer length exceeded: " + buffers[i]);
				}
				maxActual = Math.max(maxActual, len);
			}
			parser.bufferCheckPosition = sax.MAX_BUFFER_LENGTH - maxActual + parser.position;
		}
		function clearBuffers(parser) {
			for (var i = 0, l = buffers.length; i < l; i++) parser[buffers[i]] = "";
		}
		function flushBuffers(parser) {
			closeText(parser);
			if (parser.cdata !== "") {
				emitNode(parser, "oncdata", parser.cdata);
				parser.cdata = "";
			}
			if (parser.script !== "") {
				emitNode(parser, "onscript", parser.script);
				parser.script = "";
			}
		}
		SAXParser.prototype = {
			end: function() {
				end(this);
			},
			write,
			resume: function() {
				this.error = null;
				return this;
			},
			close: function() {
				return this.write(null);
			},
			flush: function() {
				flushBuffers(this);
			}
		};
		var Stream;
		try {
			Stream = __require("stream").Stream;
		} catch (ex) {
			Stream = function() {};
		}
		if (!Stream) Stream = function() {};
		var streamWraps = sax.EVENTS.filter(function(ev) {
			return ev !== "error" && ev !== "end";
		});
		function createStream(strict, opt) {
			return new SAXStream(strict, opt);
		}
		function determineBufferEncoding(data, isEnd) {
			if (data.length >= 2) {
				if (data[0] === 255 && data[1] === 254) return "utf-16le";
				if (data[0] === 254 && data[1] === 255) return "utf-16be";
			}
			if (data.length >= 3 && data[0] === 239 && data[1] === 187 && data[2] === 191) return "utf8";
			if (data.length >= 4) {
				if (data[0] === 60 && data[1] === 0 && data[2] === 63 && data[3] === 0) return "utf-16le";
				if (data[0] === 0 && data[1] === 60 && data[2] === 0 && data[3] === 63) return "utf-16be";
				return "utf8";
			}
			return isEnd ? "utf8" : null;
		}
		function SAXStream(strict, opt) {
			if (!(this instanceof SAXStream)) return new SAXStream(strict, opt);
			Stream.apply(this);
			this._parser = new SAXParser(strict, opt);
			this.writable = true;
			this.readable = true;
			var me = this;
			this._parser.onend = function() {
				me.emit("end");
			};
			this._parser.onerror = function(er) {
				me.emit("error", er);
				me._parser.error = null;
			};
			this._decoder = null;
			this._decoderBuffer = null;
			streamWraps.forEach(function(ev) {
				Object.defineProperty(me, "on" + ev, {
					get: function() {
						return me._parser["on" + ev];
					},
					set: function(h) {
						if (!h) {
							me.removeAllListeners(ev);
							me._parser["on" + ev] = h;
							return h;
						}
						me.on(ev, h);
					},
					enumerable: true,
					configurable: false
				});
			});
		}
		SAXStream.prototype = Object.create(Stream.prototype, { constructor: { value: SAXStream } });
		SAXStream.prototype._decodeBuffer = function(data, isEnd) {
			if (this._decoderBuffer) {
				data = Buffer.concat([this._decoderBuffer, data]);
				this._decoderBuffer = null;
			}
			if (!this._decoder) {
				var encoding = determineBufferEncoding(data, isEnd);
				if (!encoding) {
					this._decoderBuffer = data;
					return "";
				}
				this._parser.encoding = encoding;
				this._decoder = new TextDecoder(encoding);
			}
			return this._decoder.decode(data, { stream: !isEnd });
		};
		SAXStream.prototype.write = function(data) {
			if (typeof Buffer === "function" && typeof Buffer.isBuffer === "function" && Buffer.isBuffer(data)) data = this._decodeBuffer(data, false);
			else if (this._decoderBuffer) {
				var remaining = this._decodeBuffer(Buffer.alloc(0), true);
				if (remaining) {
					this._parser.write(remaining);
					this.emit("data", remaining);
				}
			}
			this._parser.write(data.toString());
			this.emit("data", data);
			return true;
		};
		SAXStream.prototype.end = function(chunk) {
			if (chunk && chunk.length) this.write(chunk);
			if (this._decoderBuffer) {
				var finalChunk = this._decodeBuffer(Buffer.alloc(0), true);
				if (finalChunk) {
					this._parser.write(finalChunk);
					this.emit("data", finalChunk);
				}
			} else if (this._decoder) {
				var remaining = this._decoder.decode();
				if (remaining) {
					this._parser.write(remaining);
					this.emit("data", remaining);
				}
			}
			this._parser.end();
			return true;
		};
		SAXStream.prototype.on = function(ev, handler) {
			var me = this;
			if (!me._parser["on" + ev] && streamWraps.indexOf(ev) !== -1) me._parser["on" + ev] = function() {
				var args = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
				args.splice(0, 0, ev);
				me.emit.apply(me, args);
			};
			return Stream.prototype.on.call(me, ev, handler);
		};
		var CDATAre = /^\[CDATA\[$/i;
		var DOCTYPEre = /^DOCTYPE$/i;
		var XML_NAMESPACE = "http://www.w3.org/XML/1998/namespace";
		var XMLNS_NAMESPACE = "http://www.w3.org/2000/xmlns/";
		var rootNS = {
			xml: XML_NAMESPACE,
			xmlns: XMLNS_NAMESPACE
		};
		var nameStart = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/;
		var nameBody = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
		var entityStart = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/;
		var entityBody = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
		function isWhitespace(c) {
			return c === " " || c === "\n" || c === "\r" || c === "	";
		}
		function isQuote(c) {
			return c === "\"" || c === "'";
		}
		function isAttribEnd(c) {
			return c === ">" || isWhitespace(c);
		}
		function isMatch(regex, c) {
			return regex.test(c);
		}
		function notMatch(regex, c) {
			return !isMatch(regex, c);
		}
		var S = 0;
		sax.STATE = {
			BEGIN: S++,
			BEGIN_WHITESPACE: S++,
			TEXT: S++,
			TEXT_ENTITY: S++,
			OPEN_WAKA: S++,
			SGML_DECL: S++,
			SGML_DECL_QUOTED: S++,
			DOCTYPE: S++,
			DOCTYPE_QUOTED: S++,
			DOCTYPE_DTD: S++,
			DOCTYPE_DTD_QUOTED: S++,
			COMMENT_STARTING: S++,
			COMMENT: S++,
			COMMENT_ENDING: S++,
			COMMENT_ENDED: S++,
			CDATA: S++,
			CDATA_ENDING: S++,
			CDATA_ENDING_2: S++,
			PROC_INST: S++,
			PROC_INST_BODY: S++,
			PROC_INST_ENDING: S++,
			OPEN_TAG: S++,
			OPEN_TAG_SLASH: S++,
			ATTRIB: S++,
			ATTRIB_NAME: S++,
			ATTRIB_NAME_SAW_WHITE: S++,
			ATTRIB_VALUE: S++,
			ATTRIB_VALUE_QUOTED: S++,
			ATTRIB_VALUE_CLOSED: S++,
			ATTRIB_VALUE_UNQUOTED: S++,
			ATTRIB_VALUE_ENTITY_Q: S++,
			ATTRIB_VALUE_ENTITY_U: S++,
			CLOSE_TAG: S++,
			CLOSE_TAG_SAW_WHITE: S++,
			SCRIPT: S++,
			SCRIPT_ENDING: S++
		};
		sax.XML_ENTITIES = Object.assign(Object.create(null), {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'"
		});
		sax.ENTITIES = Object.assign(Object.create(null), {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'",
			AElig: 198,
			Aacute: 193,
			Acirc: 194,
			Agrave: 192,
			Aring: 197,
			Atilde: 195,
			Auml: 196,
			Ccedil: 199,
			ETH: 208,
			Eacute: 201,
			Ecirc: 202,
			Egrave: 200,
			Euml: 203,
			Iacute: 205,
			Icirc: 206,
			Igrave: 204,
			Iuml: 207,
			Ntilde: 209,
			Oacute: 211,
			Ocirc: 212,
			Ograve: 210,
			Oslash: 216,
			Otilde: 213,
			Ouml: 214,
			THORN: 222,
			Uacute: 218,
			Ucirc: 219,
			Ugrave: 217,
			Uuml: 220,
			Yacute: 221,
			aacute: 225,
			acirc: 226,
			aelig: 230,
			agrave: 224,
			aring: 229,
			atilde: 227,
			auml: 228,
			ccedil: 231,
			eacute: 233,
			ecirc: 234,
			egrave: 232,
			eth: 240,
			euml: 235,
			iacute: 237,
			icirc: 238,
			igrave: 236,
			iuml: 239,
			ntilde: 241,
			oacute: 243,
			ocirc: 244,
			ograve: 242,
			oslash: 248,
			otilde: 245,
			ouml: 246,
			szlig: 223,
			thorn: 254,
			uacute: 250,
			ucirc: 251,
			ugrave: 249,
			uuml: 252,
			yacute: 253,
			yuml: 255,
			copy: 169,
			reg: 174,
			nbsp: 160,
			iexcl: 161,
			cent: 162,
			pound: 163,
			curren: 164,
			yen: 165,
			brvbar: 166,
			sect: 167,
			uml: 168,
			ordf: 170,
			laquo: 171,
			not: 172,
			shy: 173,
			macr: 175,
			deg: 176,
			plusmn: 177,
			sup1: 185,
			sup2: 178,
			sup3: 179,
			acute: 180,
			micro: 181,
			para: 182,
			middot: 183,
			cedil: 184,
			ordm: 186,
			raquo: 187,
			frac14: 188,
			frac12: 189,
			frac34: 190,
			iquest: 191,
			times: 215,
			divide: 247,
			OElig: 338,
			oelig: 339,
			Scaron: 352,
			scaron: 353,
			Yuml: 376,
			fnof: 402,
			circ: 710,
			tilde: 732,
			Alpha: 913,
			Beta: 914,
			Gamma: 915,
			Delta: 916,
			Epsilon: 917,
			Zeta: 918,
			Eta: 919,
			Theta: 920,
			Iota: 921,
			Kappa: 922,
			Lambda: 923,
			Mu: 924,
			Nu: 925,
			Xi: 926,
			Omicron: 927,
			Pi: 928,
			Rho: 929,
			Sigma: 931,
			Tau: 932,
			Upsilon: 933,
			Phi: 934,
			Chi: 935,
			Psi: 936,
			Omega: 937,
			alpha: 945,
			beta: 946,
			gamma: 947,
			delta: 948,
			epsilon: 949,
			zeta: 950,
			eta: 951,
			theta: 952,
			iota: 953,
			kappa: 954,
			lambda: 955,
			mu: 956,
			nu: 957,
			xi: 958,
			omicron: 959,
			pi: 960,
			rho: 961,
			sigmaf: 962,
			sigma: 963,
			tau: 964,
			upsilon: 965,
			phi: 966,
			chi: 967,
			psi: 968,
			omega: 969,
			thetasym: 977,
			upsih: 978,
			piv: 982,
			ensp: 8194,
			emsp: 8195,
			thinsp: 8201,
			zwnj: 8204,
			zwj: 8205,
			lrm: 8206,
			rlm: 8207,
			ndash: 8211,
			mdash: 8212,
			lsquo: 8216,
			rsquo: 8217,
			sbquo: 8218,
			ldquo: 8220,
			rdquo: 8221,
			bdquo: 8222,
			dagger: 8224,
			Dagger: 8225,
			bull: 8226,
			hellip: 8230,
			permil: 8240,
			prime: 8242,
			Prime: 8243,
			lsaquo: 8249,
			rsaquo: 8250,
			oline: 8254,
			frasl: 8260,
			euro: 8364,
			image: 8465,
			weierp: 8472,
			real: 8476,
			trade: 8482,
			alefsym: 8501,
			larr: 8592,
			uarr: 8593,
			rarr: 8594,
			darr: 8595,
			harr: 8596,
			crarr: 8629,
			lArr: 8656,
			uArr: 8657,
			rArr: 8658,
			dArr: 8659,
			hArr: 8660,
			forall: 8704,
			part: 8706,
			exist: 8707,
			empty: 8709,
			nabla: 8711,
			isin: 8712,
			notin: 8713,
			ni: 8715,
			prod: 8719,
			sum: 8721,
			minus: 8722,
			lowast: 8727,
			radic: 8730,
			prop: 8733,
			infin: 8734,
			ang: 8736,
			and: 8743,
			or: 8744,
			cap: 8745,
			cup: 8746,
			int: 8747,
			there4: 8756,
			sim: 8764,
			cong: 8773,
			asymp: 8776,
			ne: 8800,
			equiv: 8801,
			le: 8804,
			ge: 8805,
			sub: 8834,
			sup: 8835,
			nsub: 8836,
			sube: 8838,
			supe: 8839,
			oplus: 8853,
			otimes: 8855,
			perp: 8869,
			sdot: 8901,
			lceil: 8968,
			rceil: 8969,
			lfloor: 8970,
			rfloor: 8971,
			lang: 9001,
			rang: 9002,
			loz: 9674,
			spades: 9824,
			clubs: 9827,
			hearts: 9829,
			diams: 9830
		});
		Object.keys(sax.ENTITIES).forEach(function(key) {
			var e = sax.ENTITIES[key];
			var s = typeof e === "number" ? String.fromCharCode(e) : e;
			sax.ENTITIES[key] = s;
		});
		for (var s in sax.STATE) sax.STATE[sax.STATE[s]] = s;
		S = sax.STATE;
		function emit(parser, event, data) {
			parser[event] && parser[event](data);
		}
		function getDeclaredEncoding(body) {
			var match = body && body.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
			return match ? match[2] : null;
		}
		function normalizeEncodingName(encoding) {
			if (!encoding) return null;
			return encoding.toLowerCase().replace(/[^a-z0-9]/g, "");
		}
		function encodingsMatch(detectedEncoding, declaredEncoding) {
			const detected = normalizeEncodingName(detectedEncoding);
			const declared = normalizeEncodingName(declaredEncoding);
			if (!detected || !declared) return true;
			if (declared === "utf16") return detected === "utf16le" || detected === "utf16be";
			return detected === declared;
		}
		function validateXmlDeclarationEncoding(parser, data) {
			if (!parser.strict || !parser.encoding || !data || data.name !== "xml") return;
			var declaredEncoding = getDeclaredEncoding(data.body);
			if (declaredEncoding && !encodingsMatch(parser.encoding, declaredEncoding)) strictFail(parser, "XML declaration encoding " + declaredEncoding + " does not match detected stream encoding " + parser.encoding.toUpperCase());
		}
		function emitNode(parser, nodeType, data) {
			if (parser.textNode) closeText(parser);
			emit(parser, nodeType, data);
		}
		function closeText(parser) {
			parser.textNode = textopts(parser.opt, parser.textNode);
			if (parser.textNode) emit(parser, "ontext", parser.textNode);
			parser.textNode = "";
		}
		function textopts(opt, text) {
			if (opt.trim) text = text.trim();
			if (opt.normalize) text = text.replace(/\s+/g, " ");
			return text;
		}
		function error(parser, er) {
			closeText(parser);
			if (parser.trackPosition) er += "\nLine: " + parser.line + "\nColumn: " + parser.column + "\nChar: " + parser.c;
			er = new Error(er);
			parser.error = er;
			emit(parser, "onerror", er);
			return parser;
		}
		function end(parser) {
			if (parser.sawRoot && !parser.closedRoot) strictFail(parser, "Unclosed root tag");
			if (parser.state !== S.BEGIN && parser.state !== S.BEGIN_WHITESPACE && parser.state !== S.TEXT) error(parser, "Unexpected end");
			closeText(parser);
			parser.c = "";
			parser.closed = true;
			emit(parser, "onend");
			SAXParser.call(parser, parser.strict, parser.opt);
			return parser;
		}
		function strictFail(parser, message) {
			if (typeof parser !== "object" || !(parser instanceof SAXParser)) throw new Error("bad call to strictFail");
			if (parser.strict) error(parser, message);
		}
		function newTag(parser) {
			if (!parser.strict) parser.tagName = parser.tagName[parser.looseCase]();
			var parent = parser.tags[parser.tags.length - 1] || parser;
			var tag = parser.tag = {
				name: parser.tagName,
				attributes: {}
			};
			if (parser.opt.xmlns) tag.ns = parent.ns;
			parser.attribList.length = 0;
			emitNode(parser, "onopentagstart", tag);
		}
		function qname(name, attribute) {
			var qualName = name.indexOf(":") < 0 ? ["", name] : name.split(":");
			var prefix = qualName[0];
			var local = qualName[1];
			if (attribute && name === "xmlns") {
				prefix = "xmlns";
				local = "";
			}
			return {
				prefix,
				local
			};
		}
		function attrib(parser) {
			if (!parser.strict) parser.attribName = parser.attribName[parser.looseCase]();
			if (parser.attribList.indexOf(parser.attribName) !== -1 || parser.tag.attributes.hasOwnProperty(parser.attribName)) {
				parser.attribName = parser.attribValue = "";
				return;
			}
			if (parser.opt.xmlns) {
				var qn = qname(parser.attribName, true);
				var prefix = qn.prefix;
				var local = qn.local;
				if (prefix === "xmlns") {
					if (local === "xml" && parser.attribValue !== XML_NAMESPACE) strictFail(parser, "xml: prefix must be bound to " + XML_NAMESPACE + "\nActual: " + parser.attribValue);
					else if (local === "xmlns" && parser.attribValue !== XMLNS_NAMESPACE) strictFail(parser, "xmlns: prefix must be bound to " + XMLNS_NAMESPACE + "\nActual: " + parser.attribValue);
					else {
						var tag = parser.tag;
						var parent = parser.tags[parser.tags.length - 1] || parser;
						if (tag.ns === parent.ns) tag.ns = Object.create(parent.ns);
						tag.ns[local] = parser.attribValue;
					}
				}
				parser.attribList.push([parser.attribName, parser.attribValue]);
			} else {
				parser.tag.attributes[parser.attribName] = parser.attribValue;
				emitNode(parser, "onattribute", {
					name: parser.attribName,
					value: parser.attribValue
				});
			}
			parser.attribName = parser.attribValue = "";
		}
		function openTag(parser, selfClosing) {
			if (parser.opt.xmlns) {
				var tag = parser.tag;
				var qn = qname(parser.tagName);
				tag.prefix = qn.prefix;
				tag.local = qn.local;
				tag.uri = tag.ns[qn.prefix] || "";
				if (tag.prefix && !tag.uri) {
					strictFail(parser, "Unbound namespace prefix: " + JSON.stringify(parser.tagName));
					tag.uri = qn.prefix;
				}
				var parent = parser.tags[parser.tags.length - 1] || parser;
				if (tag.ns && parent.ns !== tag.ns) Object.keys(tag.ns).forEach(function(p) {
					emitNode(parser, "onopennamespace", {
						prefix: p,
						uri: tag.ns[p]
					});
				});
				for (var i = 0, l = parser.attribList.length; i < l; i++) {
					var nv = parser.attribList[i];
					var name = nv[0];
					var value = nv[1];
					var qualName = qname(name, true);
					var prefix = qualName.prefix;
					var local = qualName.local;
					var uri = prefix === "" ? "" : tag.ns[prefix] || "";
					var a = {
						name,
						value,
						prefix,
						local,
						uri
					};
					if (prefix && prefix !== "xmlns" && !uri) {
						strictFail(parser, "Unbound namespace prefix: " + JSON.stringify(prefix));
						a.uri = prefix;
					}
					parser.tag.attributes[name] = a;
					emitNode(parser, "onattribute", a);
				}
				parser.attribList.length = 0;
			}
			parser.tag.isSelfClosing = !!selfClosing;
			parser.sawRoot = true;
			parser.tags.push(parser.tag);
			emitNode(parser, "onopentag", parser.tag);
			if (!selfClosing) {
				if (!parser.noscript && parser.tagName.toLowerCase() === "script") parser.state = S.SCRIPT;
				else parser.state = S.TEXT;
				parser.tag = null;
				parser.tagName = "";
			}
			parser.attribName = parser.attribValue = "";
			parser.attribList.length = 0;
		}
		function closeTag(parser) {
			if (!parser.tagName) {
				strictFail(parser, "Weird empty close tag.");
				parser.textNode += "</>";
				parser.state = S.TEXT;
				return;
			}
			if (parser.script) {
				if (parser.tagName !== "script") {
					parser.script += "</" + parser.tagName + ">";
					parser.tagName = "";
					parser.state = S.SCRIPT;
					return;
				}
				emitNode(parser, "onscript", parser.script);
				parser.script = "";
			}
			var t = parser.tags.length;
			var tagName = parser.tagName;
			if (!parser.strict) tagName = tagName[parser.looseCase]();
			var closeTo = tagName;
			while (t--) if (parser.tags[t].name !== closeTo) strictFail(parser, "Unexpected close tag");
			else break;
			if (t < 0) {
				strictFail(parser, "Unmatched closing tag: " + parser.tagName);
				parser.textNode += "</" + parser.tagName + ">";
				parser.state = S.TEXT;
				return;
			}
			parser.tagName = tagName;
			var s = parser.tags.length;
			while (s-- > t) {
				var tag = parser.tag = parser.tags.pop();
				parser.tagName = parser.tag.name;
				emitNode(parser, "onclosetag", parser.tagName);
				var x = {};
				for (var i in tag.ns) x[i] = tag.ns[i];
				var parent = parser.tags[parser.tags.length - 1] || parser;
				if (parser.opt.xmlns && tag.ns !== parent.ns) Object.keys(tag.ns).forEach(function(p) {
					var n = tag.ns[p];
					emitNode(parser, "onclosenamespace", {
						prefix: p,
						uri: n
					});
				});
			}
			if (t === 0) parser.closedRoot = true;
			parser.tagName = parser.attribValue = parser.attribName = "";
			parser.attribList.length = 0;
			parser.state = S.TEXT;
		}
		function parseEntity(parser) {
			var entity = parser.entity;
			var entityLC = entity.toLowerCase();
			var num;
			var numStr = "";
			if (parser.ENTITIES[entity]) return parser.ENTITIES[entity];
			if (parser.ENTITIES[entityLC]) return parser.ENTITIES[entityLC];
			entity = entityLC;
			if (entity.charAt(0) === "#") {
				if (entity.charAt(1) === "x") {
					entity = entity.slice(2);
					num = parseInt(entity, 16);
					numStr = num.toString(16);
				} else {
					entity = entity.slice(1);
					num = parseInt(entity, 10);
					numStr = num.toString(10);
				}
			}
			entity = entity.replace(/^0+/, "");
			if (isNaN(num) || numStr.toLowerCase() !== entity || num < 0 || num > 1114111 || !isXmlChar(num)) {
				strictFail(parser, "Invalid character entity");
				return "&" + parser.entity + ";";
			}
			return String.fromCodePoint(num);
		}
		function isXmlChar(num) {
			return num === 9 || num === 10 || num === 13 || num >= 32 && num <= 55295 || num >= 57344 && num <= 65533 || num >= 65536 && num <= 1114111;
		}
		function beginWhiteSpace(parser, c) {
			if (c === "<") {
				parser.state = S.OPEN_WAKA;
				parser.startTagPosition = parser.position;
			} else if (!isWhitespace(c)) {
				strictFail(parser, "Non-whitespace before first tag.");
				parser.textNode = c;
				parser.state = S.TEXT;
			}
		}
		function charAt(chunk, i) {
			var result = "";
			if (i < chunk.length) result = chunk.charAt(i);
			return result;
		}
		function write(chunk) {
			var parser = this;
			if (this.error) throw this.error;
			if (parser.closed) return error(parser, "Cannot write after close. Assign an onready handler.");
			if (chunk === null) return end(parser);
			if (typeof chunk === "object") chunk = chunk.toString();
			var i = 0;
			var c = "";
			while (true) {
				c = charAt(chunk, i++);
				parser.c = c;
				if (!c) break;
				if (parser.trackPosition) {
					parser.position++;
					if (c === "\n") {
						parser.line++;
						parser.column = 0;
					} else parser.column++;
				}
				switch (parser.state) {
					case S.BEGIN:
						parser.state = S.BEGIN_WHITESPACE;
						if (c === "﻿") continue;
						beginWhiteSpace(parser, c);
						continue;
					case S.BEGIN_WHITESPACE:
						beginWhiteSpace(parser, c);
						continue;
					case S.TEXT:
						if (parser.sawRoot && !parser.closedRoot) {
							var starti = i - 1;
							while (c && c !== "<" && c !== "&") {
								c = charAt(chunk, i++);
								if (c && parser.trackPosition) {
									parser.position++;
									if (c === "\n") {
										parser.line++;
										parser.column = 0;
									} else parser.column++;
								}
							}
							parser.textNode += chunk.substring(starti, i - 1);
						}
						if (c === "<" && !(parser.sawRoot && parser.closedRoot && !parser.strict)) {
							parser.state = S.OPEN_WAKA;
							parser.startTagPosition = parser.position;
						} else {
							if (!isWhitespace(c) && (!parser.sawRoot || parser.closedRoot)) strictFail(parser, "Text data outside of root node.");
							if (c === "&") parser.state = S.TEXT_ENTITY;
							else parser.textNode += c;
						}
						continue;
					case S.SCRIPT:
						if (c === "<") parser.state = S.SCRIPT_ENDING;
						else parser.script += c;
						continue;
					case S.SCRIPT_ENDING:
						if (c === "/") parser.state = S.CLOSE_TAG;
						else {
							parser.script += "<" + c;
							parser.state = S.SCRIPT;
						}
						continue;
					case S.OPEN_WAKA:
						if (c === "!") {
							parser.state = S.SGML_DECL;
							parser.sgmlDecl = "";
						} else if (isWhitespace(c)) {} else if (isMatch(nameStart, c)) {
							parser.state = S.OPEN_TAG;
							parser.tagName = c;
						} else if (c === "/") {
							parser.state = S.CLOSE_TAG;
							parser.tagName = "";
						} else if (c === "?") {
							parser.state = S.PROC_INST;
							parser.procInstName = parser.procInstBody = "";
						} else {
							strictFail(parser, "Unencoded <");
							if (parser.startTagPosition + 1 < parser.position) {
								var pad = parser.position - parser.startTagPosition;
								c = new Array(pad).join(" ") + c;
							}
							parser.textNode += "<" + c;
							parser.state = S.TEXT;
						}
						continue;
					case S.SGML_DECL:
						if (parser.sgmlDecl + c === "--") {
							parser.state = S.COMMENT;
							parser.comment = "";
							parser.sgmlDecl = "";
							continue;
						}
						if (parser.doctype && parser.doctype !== true && parser.sgmlDecl) {
							parser.state = S.DOCTYPE_DTD;
							parser.doctype += "<!" + parser.sgmlDecl + c;
							parser.sgmlDecl = "";
						} else if (CDATAre.test(parser.sgmlDecl + c)) {
							emitNode(parser, "onopencdata");
							parser.state = S.CDATA;
							parser.sgmlDecl = "";
							parser.cdata = "";
						} else if (DOCTYPEre.test(parser.sgmlDecl + c)) {
							parser.state = S.DOCTYPE;
							if (parser.doctype || parser.sawRoot) strictFail(parser, "Inappropriately located doctype declaration");
							parser.doctype = "";
							parser.sgmlDecl = "";
						} else if (c === ">") {
							emitNode(parser, "onsgmldeclaration", parser.sgmlDecl);
							parser.sgmlDecl = "";
							parser.state = S.TEXT;
						} else if (isQuote(c)) {
							parser.state = S.SGML_DECL_QUOTED;
							parser.sgmlDecl += c;
						} else parser.sgmlDecl += c;
						continue;
					case S.SGML_DECL_QUOTED:
						if (c === parser.q) {
							parser.state = S.SGML_DECL;
							parser.q = "";
						}
						parser.sgmlDecl += c;
						continue;
					case S.DOCTYPE:
						if (c === ">") {
							parser.state = S.TEXT;
							emitNode(parser, "ondoctype", parser.doctype);
							parser.doctype = true;
						} else {
							parser.doctype += c;
							if (c === "[") parser.state = S.DOCTYPE_DTD;
							else if (isQuote(c)) {
								parser.state = S.DOCTYPE_QUOTED;
								parser.q = c;
							}
						}
						continue;
					case S.DOCTYPE_QUOTED:
						parser.doctype += c;
						if (c === parser.q) {
							parser.q = "";
							parser.state = S.DOCTYPE;
						}
						continue;
					case S.DOCTYPE_DTD:
						if (c === "]") {
							parser.doctype += c;
							parser.state = S.DOCTYPE;
						} else if (c === "<") {
							parser.state = S.OPEN_WAKA;
							parser.startTagPosition = parser.position;
						} else if (isQuote(c)) {
							parser.doctype += c;
							parser.state = S.DOCTYPE_DTD_QUOTED;
							parser.q = c;
						} else parser.doctype += c;
						continue;
					case S.DOCTYPE_DTD_QUOTED:
						parser.doctype += c;
						if (c === parser.q) {
							parser.state = S.DOCTYPE_DTD;
							parser.q = "";
						}
						continue;
					case S.COMMENT:
						if (c === "-") parser.state = S.COMMENT_ENDING;
						else parser.comment += c;
						continue;
					case S.COMMENT_ENDING:
						if (c === "-") {
							parser.state = S.COMMENT_ENDED;
							parser.comment = textopts(parser.opt, parser.comment);
							if (parser.comment) emitNode(parser, "oncomment", parser.comment);
							parser.comment = "";
						} else {
							parser.comment += "-" + c;
							parser.state = S.COMMENT;
						}
						continue;
					case S.COMMENT_ENDED:
						if (c !== ">") {
							strictFail(parser, "Malformed comment");
							parser.comment += "--" + c;
							parser.state = S.COMMENT;
						} else if (parser.doctype && parser.doctype !== true) parser.state = S.DOCTYPE_DTD;
						else parser.state = S.TEXT;
						continue;
					case S.CDATA:
						var starti = i - 1;
						while (c && c !== "]") {
							c = charAt(chunk, i++);
							if (c && parser.trackPosition) {
								parser.position++;
								if (c === "\n") {
									parser.line++;
									parser.column = 0;
								} else parser.column++;
							}
						}
						parser.cdata += chunk.substring(starti, i - 1);
						if (c === "]") parser.state = S.CDATA_ENDING;
						continue;
					case S.CDATA_ENDING:
						if (c === "]") parser.state = S.CDATA_ENDING_2;
						else {
							parser.cdata += "]" + c;
							parser.state = S.CDATA;
						}
						continue;
					case S.CDATA_ENDING_2:
						if (c === ">") {
							if (parser.cdata) emitNode(parser, "oncdata", parser.cdata);
							emitNode(parser, "onclosecdata");
							parser.cdata = "";
							parser.state = S.TEXT;
						} else if (c === "]") parser.cdata += "]";
						else {
							parser.cdata += "]]" + c;
							parser.state = S.CDATA;
						}
						continue;
					case S.PROC_INST:
						if (c === "?") parser.state = S.PROC_INST_ENDING;
						else if (isWhitespace(c)) parser.state = S.PROC_INST_BODY;
						else parser.procInstName += c;
						continue;
					case S.PROC_INST_BODY:
						if (!parser.procInstBody && isWhitespace(c)) continue;
						else if (c === "?") parser.state = S.PROC_INST_ENDING;
						else parser.procInstBody += c;
						continue;
					case S.PROC_INST_ENDING:
						if (c === ">") {
							const procInstEndData = {
								name: parser.procInstName,
								body: parser.procInstBody
							};
							validateXmlDeclarationEncoding(parser, procInstEndData);
							emitNode(parser, "onprocessinginstruction", procInstEndData);
							parser.procInstName = parser.procInstBody = "";
							parser.state = S.TEXT;
						} else {
							parser.procInstBody += "?" + c;
							parser.state = S.PROC_INST_BODY;
						}
						continue;
					case S.OPEN_TAG:
						if (isMatch(nameBody, c)) parser.tagName += c;
						else {
							newTag(parser);
							if (c === ">") openTag(parser);
							else if (c === "/") parser.state = S.OPEN_TAG_SLASH;
							else {
								if (!isWhitespace(c)) strictFail(parser, "Invalid character in tag name");
								parser.state = S.ATTRIB;
							}
						}
						continue;
					case S.OPEN_TAG_SLASH:
						if (c === ">") {
							openTag(parser, true);
							closeTag(parser);
						} else {
							strictFail(parser, "Forward-slash in opening tag not followed by >");
							parser.state = S.ATTRIB;
						}
						continue;
					case S.ATTRIB:
						if (isWhitespace(c)) continue;
						else if (c === ">") openTag(parser);
						else if (c === "/") parser.state = S.OPEN_TAG_SLASH;
						else if (isMatch(nameStart, c)) {
							parser.attribName = c;
							parser.attribValue = "";
							parser.state = S.ATTRIB_NAME;
						} else strictFail(parser, "Invalid attribute name");
						continue;
					case S.ATTRIB_NAME:
						if (c === "=") parser.state = S.ATTRIB_VALUE;
						else if (c === ">") {
							strictFail(parser, "Attribute without value");
							parser.attribValue = parser.attribName;
							attrib(parser);
							openTag(parser);
						} else if (isWhitespace(c)) parser.state = S.ATTRIB_NAME_SAW_WHITE;
						else if (isMatch(nameBody, c)) parser.attribName += c;
						else strictFail(parser, "Invalid attribute name");
						continue;
					case S.ATTRIB_NAME_SAW_WHITE:
						if (c === "=") parser.state = S.ATTRIB_VALUE;
						else if (isWhitespace(c)) continue;
						else {
							strictFail(parser, "Attribute without value");
							parser.tag.attributes[parser.attribName] = "";
							parser.attribValue = "";
							emitNode(parser, "onattribute", {
								name: parser.attribName,
								value: ""
							});
							parser.attribName = "";
							if (c === ">") openTag(parser);
							else if (isMatch(nameStart, c)) {
								parser.attribName = c;
								parser.state = S.ATTRIB_NAME;
							} else {
								strictFail(parser, "Invalid attribute name");
								parser.state = S.ATTRIB;
							}
						}
						continue;
					case S.ATTRIB_VALUE:
						if (isWhitespace(c)) continue;
						else if (isQuote(c)) {
							parser.q = c;
							parser.state = S.ATTRIB_VALUE_QUOTED;
						} else {
							if (!parser.opt.unquotedAttributeValues) error(parser, "Unquoted attribute value");
							parser.state = S.ATTRIB_VALUE_UNQUOTED;
							parser.attribValue = c;
						}
						continue;
					case S.ATTRIB_VALUE_QUOTED:
						if (c !== parser.q) {
							if (c === "&") parser.state = S.ATTRIB_VALUE_ENTITY_Q;
							else parser.attribValue += c;
							continue;
						}
						attrib(parser);
						parser.q = "";
						parser.state = S.ATTRIB_VALUE_CLOSED;
						continue;
					case S.ATTRIB_VALUE_CLOSED:
						if (isWhitespace(c)) parser.state = S.ATTRIB;
						else if (c === ">") openTag(parser);
						else if (c === "/") parser.state = S.OPEN_TAG_SLASH;
						else if (isMatch(nameStart, c)) {
							strictFail(parser, "No whitespace between attributes");
							parser.attribName = c;
							parser.attribValue = "";
							parser.state = S.ATTRIB_NAME;
						} else strictFail(parser, "Invalid attribute name");
						continue;
					case S.ATTRIB_VALUE_UNQUOTED:
						if (!isAttribEnd(c)) {
							if (c === "&") parser.state = S.ATTRIB_VALUE_ENTITY_U;
							else parser.attribValue += c;
							continue;
						}
						attrib(parser);
						if (c === ">") openTag(parser);
						else parser.state = S.ATTRIB;
						continue;
					case S.CLOSE_TAG:
						if (!parser.tagName) {
							if (isWhitespace(c)) continue;
							else if (notMatch(nameStart, c)) {
								if (parser.script) {
									parser.script += "</" + c;
									parser.state = S.SCRIPT;
								} else strictFail(parser, "Invalid tagname in closing tag.");
							} else parser.tagName = c;
						} else if (c === ">") closeTag(parser);
						else if (isMatch(nameBody, c)) parser.tagName += c;
						else if (parser.script) {
							parser.script += "</" + parser.tagName + c;
							parser.tagName = "";
							parser.state = S.SCRIPT;
						} else {
							if (!isWhitespace(c)) strictFail(parser, "Invalid tagname in closing tag");
							parser.state = S.CLOSE_TAG_SAW_WHITE;
						}
						continue;
					case S.CLOSE_TAG_SAW_WHITE:
						if (isWhitespace(c)) continue;
						if (c === ">") closeTag(parser);
						else strictFail(parser, "Invalid characters in closing tag");
						continue;
					case S.TEXT_ENTITY:
					case S.ATTRIB_VALUE_ENTITY_Q:
					case S.ATTRIB_VALUE_ENTITY_U:
						var returnState;
						var buffer;
						switch (parser.state) {
							case S.TEXT_ENTITY:
								returnState = S.TEXT;
								buffer = "textNode";
								break;
							case S.ATTRIB_VALUE_ENTITY_Q:
								returnState = S.ATTRIB_VALUE_QUOTED;
								buffer = "attribValue";
								break;
							case S.ATTRIB_VALUE_ENTITY_U:
								returnState = S.ATTRIB_VALUE_UNQUOTED;
								buffer = "attribValue";
						}
						if (c === ";") {
							var parsedEntity = parseEntity(parser);
							if (parser.opt.unparsedEntities && !Object.values(sax.XML_ENTITIES).includes(parsedEntity)) {
								if ((parser.entityCount += 1) > parser.opt.maxEntityCount) error(parser, "Parsed entity count exceeds max entity count");
								if ((parser.entityDepth += 1) > parser.opt.maxEntityDepth) error(parser, "Parsed entity depth exceeds max entity depth");
								parser.entity = "";
								parser.state = returnState;
								parser.write(parsedEntity);
								parser.entityDepth -= 1;
							} else {
								parser[buffer] += parsedEntity;
								parser.entity = "";
								parser.state = returnState;
							}
						} else if (isMatch(parser.entity.length ? entityBody : entityStart, c)) parser.entity += c;
						else {
							strictFail(parser, "Invalid character in entity name");
							parser[buffer] += "&" + parser.entity + c;
							parser.entity = "";
							parser.state = returnState;
						}
						continue;
					default: throw new Error(parser, "Unknown state: " + parser.state);
				}
			}
			if (parser.position >= parser.bufferCheckPosition) checkBufferLength(parser);
			return parser;
		}
		/*! http://mths.be/fromcodepoint v0.1.0 by @mathias */
		/* istanbul ignore next */
		if (!String.fromCodePoint) (function() {
			var stringFromCharCode = String.fromCharCode;
			var floor = Math.floor;
			var fromCodePoint = function() {
				var MAX_SIZE = 16384;
				var codeUnits = [];
				var highSurrogate;
				var lowSurrogate;
				var index = -1;
				var length = arguments.length;
				if (!length) return "";
				var result = "";
				while (++index < length) {
					var codePoint = Number(arguments[index]);
					if (!isFinite(codePoint) || codePoint < 0 || codePoint > 1114111 || floor(codePoint) !== codePoint) throw RangeError("Invalid code point: " + codePoint);
					if (codePoint <= 65535) codeUnits.push(codePoint);
					else {
						codePoint -= 65536;
						highSurrogate = (codePoint >> 10) + 55296;
						lowSurrogate = codePoint % 1024 + 56320;
						codeUnits.push(highSurrogate, lowSurrogate);
					}
					if (index + 1 === length || codeUnits.length > MAX_SIZE) {
						result += stringFromCharCode.apply(null, codeUnits);
						codeUnits.length = 0;
					}
				}
				return result;
			};
			/* istanbul ignore next */
			if (Object.defineProperty) Object.defineProperty(String, "fromCodePoint", {
				value: fromCodePoint,
				configurable: true,
				writable: true
			});
			else String.fromCodePoint = fromCodePoint;
		})();
	})(typeof exports === "undefined" ? this$1.sax = {} : exports);
}));
//#endregion
//#region node_modules/.pnpm/xml-js@1.6.11/node_modules/xml-js/lib/array-helper.js
var require_array_helper = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = { isArray: function(value) {
		if (Array.isArray) return Array.isArray(value);
		return Object.prototype.toString.call(value) === "[object Array]";
	} };
}));
//#endregion
//#region node_modules/.pnpm/xml-js@1.6.11/node_modules/xml-js/lib/options-helper.js
var require_options_helper = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var isArray = require_array_helper().isArray;
	module.exports = {
		copyOptions: function(options) {
			var key, copy = {};
			for (key in options) if (options.hasOwnProperty(key)) copy[key] = options[key];
			return copy;
		},
		ensureFlagExists: function(item, options) {
			if (!(item in options) || typeof options[item] !== "boolean") options[item] = false;
		},
		ensureSpacesExists: function(options) {
			if (!("spaces" in options) || typeof options.spaces !== "number" && typeof options.spaces !== "string") options.spaces = 0;
		},
		ensureAlwaysArrayExists: function(options) {
			if (!("alwaysArray" in options) || typeof options.alwaysArray !== "boolean" && !isArray(options.alwaysArray)) options.alwaysArray = false;
		},
		ensureKeyExists: function(key, options) {
			if (!(key + "Key" in options) || typeof options[key + "Key"] !== "string") options[key + "Key"] = options.compact ? "_" + key : key;
		},
		checkFnExists: function(key, options) {
			return key + "Fn" in options;
		}
	};
}));
//#endregion
//#region node_modules/.pnpm/xml-js@1.6.11/node_modules/xml-js/lib/xml2js.js
var require_xml2js = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var sax = require_sax();
	var expat = {
		on: function() {},
		parse: function() {}
	};
	var helper = require_options_helper();
	var isArray = require_array_helper().isArray;
	var options;
	var pureJsParser = true;
	var currentElement;
	function validateOptions(userOptions) {
		options = helper.copyOptions(userOptions);
		helper.ensureFlagExists("ignoreDeclaration", options);
		helper.ensureFlagExists("ignoreInstruction", options);
		helper.ensureFlagExists("ignoreAttributes", options);
		helper.ensureFlagExists("ignoreText", options);
		helper.ensureFlagExists("ignoreComment", options);
		helper.ensureFlagExists("ignoreCdata", options);
		helper.ensureFlagExists("ignoreDoctype", options);
		helper.ensureFlagExists("compact", options);
		helper.ensureFlagExists("alwaysChildren", options);
		helper.ensureFlagExists("addParent", options);
		helper.ensureFlagExists("trim", options);
		helper.ensureFlagExists("nativeType", options);
		helper.ensureFlagExists("nativeTypeAttributes", options);
		helper.ensureFlagExists("sanitize", options);
		helper.ensureFlagExists("instructionHasAttributes", options);
		helper.ensureFlagExists("captureSpacesBetweenElements", options);
		helper.ensureAlwaysArrayExists(options);
		helper.ensureKeyExists("declaration", options);
		helper.ensureKeyExists("instruction", options);
		helper.ensureKeyExists("attributes", options);
		helper.ensureKeyExists("text", options);
		helper.ensureKeyExists("comment", options);
		helper.ensureKeyExists("cdata", options);
		helper.ensureKeyExists("doctype", options);
		helper.ensureKeyExists("type", options);
		helper.ensureKeyExists("name", options);
		helper.ensureKeyExists("elements", options);
		helper.ensureKeyExists("parent", options);
		helper.checkFnExists("doctype", options);
		helper.checkFnExists("instruction", options);
		helper.checkFnExists("cdata", options);
		helper.checkFnExists("comment", options);
		helper.checkFnExists("text", options);
		helper.checkFnExists("instructionName", options);
		helper.checkFnExists("elementName", options);
		helper.checkFnExists("attributeName", options);
		helper.checkFnExists("attributeValue", options);
		helper.checkFnExists("attributes", options);
		return options;
	}
	function nativeType(value) {
		var nValue = Number(value);
		if (!isNaN(nValue)) return nValue;
		var bValue = value.toLowerCase();
		if (bValue === "true") return true;
		else if (bValue === "false") return false;
		return value;
	}
	function addField(type, value) {
		var key;
		if (options.compact) {
			if (!currentElement[options[type + "Key"]] && (isArray(options.alwaysArray) ? options.alwaysArray.indexOf(options[type + "Key"]) !== -1 : options.alwaysArray)) currentElement[options[type + "Key"]] = [];
			if (currentElement[options[type + "Key"]] && !isArray(currentElement[options[type + "Key"]])) currentElement[options[type + "Key"]] = [currentElement[options[type + "Key"]]];
			if (type + "Fn" in options && typeof value === "string") value = options[type + "Fn"](value, currentElement);
			if (type === "instruction" && ("instructionFn" in options || "instructionNameFn" in options)) {
				for (key in value) if (value.hasOwnProperty(key)) {
					if ("instructionFn" in options) value[key] = options.instructionFn(value[key], key, currentElement);
					else {
						var temp = value[key];
						delete value[key];
						value[options.instructionNameFn(key, temp, currentElement)] = temp;
					}
				}
			}
			if (isArray(currentElement[options[type + "Key"]])) currentElement[options[type + "Key"]].push(value);
			else currentElement[options[type + "Key"]] = value;
		} else {
			if (!currentElement[options.elementsKey]) currentElement[options.elementsKey] = [];
			var element = {};
			element[options.typeKey] = type;
			if (type === "instruction") {
				for (key in value) if (value.hasOwnProperty(key)) break;
				element[options.nameKey] = "instructionNameFn" in options ? options.instructionNameFn(key, value, currentElement) : key;
				if (options.instructionHasAttributes) {
					element[options.attributesKey] = value[key][options.attributesKey];
					if ("instructionFn" in options) element[options.attributesKey] = options.instructionFn(element[options.attributesKey], key, currentElement);
				} else {
					if ("instructionFn" in options) value[key] = options.instructionFn(value[key], key, currentElement);
					element[options.instructionKey] = value[key];
				}
			} else {
				if (type + "Fn" in options) value = options[type + "Fn"](value, currentElement);
				element[options[type + "Key"]] = value;
			}
			if (options.addParent) element[options.parentKey] = currentElement;
			currentElement[options.elementsKey].push(element);
		}
	}
	function manipulateAttributes(attributes) {
		if ("attributesFn" in options && attributes) attributes = options.attributesFn(attributes, currentElement);
		if ((options.trim || "attributeValueFn" in options || "attributeNameFn" in options || options.nativeTypeAttributes) && attributes) {
			var key;
			for (key in attributes) if (attributes.hasOwnProperty(key)) {
				if (options.trim) attributes[key] = attributes[key].trim();
				if (options.nativeTypeAttributes) attributes[key] = nativeType(attributes[key]);
				if ("attributeValueFn" in options) attributes[key] = options.attributeValueFn(attributes[key], key, currentElement);
				if ("attributeNameFn" in options) {
					var temp = attributes[key];
					delete attributes[key];
					attributes[options.attributeNameFn(key, attributes[key], currentElement)] = temp;
				}
			}
		}
		return attributes;
	}
	function onInstruction(instruction) {
		var attributes = {};
		if (instruction.body && (instruction.name.toLowerCase() === "xml" || options.instructionHasAttributes)) {
			var attrsRegExp = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\w+))\s*/g;
			var match;
			while ((match = attrsRegExp.exec(instruction.body)) !== null) attributes[match[1]] = match[2] || match[3] || match[4];
			attributes = manipulateAttributes(attributes);
		}
		if (instruction.name.toLowerCase() === "xml") {
			if (options.ignoreDeclaration) return;
			currentElement[options.declarationKey] = {};
			if (Object.keys(attributes).length) currentElement[options.declarationKey][options.attributesKey] = attributes;
			if (options.addParent) currentElement[options.declarationKey][options.parentKey] = currentElement;
		} else {
			if (options.ignoreInstruction) return;
			if (options.trim) instruction.body = instruction.body.trim();
			var value = {};
			if (options.instructionHasAttributes && Object.keys(attributes).length) {
				value[instruction.name] = {};
				value[instruction.name][options.attributesKey] = attributes;
			} else value[instruction.name] = instruction.body;
			addField("instruction", value);
		}
	}
	function onStartElement(name, attributes) {
		var element;
		if (typeof name === "object") {
			attributes = name.attributes;
			name = name.name;
		}
		attributes = manipulateAttributes(attributes);
		if ("elementNameFn" in options) name = options.elementNameFn(name, currentElement);
		if (options.compact) {
			element = {};
			if (!options.ignoreAttributes && attributes && Object.keys(attributes).length) {
				element[options.attributesKey] = {};
				var key;
				for (key in attributes) if (attributes.hasOwnProperty(key)) element[options.attributesKey][key] = attributes[key];
			}
			if (!(name in currentElement) && (isArray(options.alwaysArray) ? options.alwaysArray.indexOf(name) !== -1 : options.alwaysArray)) currentElement[name] = [];
			if (currentElement[name] && !isArray(currentElement[name])) currentElement[name] = [currentElement[name]];
			if (isArray(currentElement[name])) currentElement[name].push(element);
			else currentElement[name] = element;
		} else {
			if (!currentElement[options.elementsKey]) currentElement[options.elementsKey] = [];
			element = {};
			element[options.typeKey] = "element";
			element[options.nameKey] = name;
			if (!options.ignoreAttributes && attributes && Object.keys(attributes).length) element[options.attributesKey] = attributes;
			if (options.alwaysChildren) element[options.elementsKey] = [];
			currentElement[options.elementsKey].push(element);
		}
		element[options.parentKey] = currentElement;
		currentElement = element;
	}
	function onText(text) {
		if (options.ignoreText) return;
		if (!text.trim() && !options.captureSpacesBetweenElements) return;
		if (options.trim) text = text.trim();
		if (options.nativeType) text = nativeType(text);
		if (options.sanitize) text = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
		addField("text", text);
	}
	function onComment(comment) {
		if (options.ignoreComment) return;
		if (options.trim) comment = comment.trim();
		addField("comment", comment);
	}
	function onEndElement(name) {
		var parentElement = currentElement[options.parentKey];
		if (!options.addParent) delete currentElement[options.parentKey];
		currentElement = parentElement;
	}
	function onCdata(cdata) {
		if (options.ignoreCdata) return;
		if (options.trim) cdata = cdata.trim();
		addField("cdata", cdata);
	}
	function onDoctype(doctype) {
		if (options.ignoreDoctype) return;
		doctype = doctype.replace(/^ /, "");
		if (options.trim) doctype = doctype.trim();
		addField("doctype", doctype);
	}
	function onError(error) {
		error.note = error;
	}
	module.exports = function(xml, userOptions) {
		var parser = pureJsParser ? sax.parser(true, {}) : parser = new expat.Parser("UTF-8");
		var result = {};
		currentElement = result;
		options = validateOptions(userOptions);
		if (pureJsParser) {
			parser.opt = { strictEntities: true };
			parser.onopentag = onStartElement;
			parser.ontext = onText;
			parser.oncomment = onComment;
			parser.onclosetag = onEndElement;
			parser.onerror = onError;
			parser.oncdata = onCdata;
			parser.ondoctype = onDoctype;
			parser.onprocessinginstruction = onInstruction;
		} else {
			parser.on("startElement", onStartElement);
			parser.on("text", onText);
			parser.on("comment", onComment);
			parser.on("endElement", onEndElement);
			parser.on("error", onError);
		}
		if (pureJsParser) parser.write(xml).close();
		else if (!parser.parse(xml)) throw new Error("XML parsing error: " + parser.getError());
		if (result[options.elementsKey]) {
			var temp = result[options.elementsKey];
			delete result[options.elementsKey];
			result[options.elementsKey] = temp;
			delete result.text;
		}
		return result;
	};
}));
//#endregion
//#region node_modules/.pnpm/xml-js@1.6.11/node_modules/xml-js/lib/xml2json.js
var require_xml2json = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var helper = require_options_helper();
	var xml2js = require_xml2js();
	function validateOptions(userOptions) {
		var options = helper.copyOptions(userOptions);
		helper.ensureSpacesExists(options);
		return options;
	}
	module.exports = function(xml, userOptions) {
		var options = validateOptions(userOptions), js = xml2js(xml, options), json, parentKey = "compact" in options && options.compact ? "_parent" : "parent";
		if ("addParent" in options && options.addParent) json = JSON.stringify(js, function(k, v) {
			return k === parentKey ? "_" : v;
		}, options.spaces);
		else json = JSON.stringify(js, null, options.spaces);
		return json.replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
	};
}));
//#endregion
//#region node_modules/.pnpm/xml-js@1.6.11/node_modules/xml-js/lib/js2xml.js
var require_js2xml = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var helper = require_options_helper();
	var isArray = require_array_helper().isArray;
	var currentElement;
	var currentElementName;
	function validateOptions(userOptions) {
		var options = helper.copyOptions(userOptions);
		helper.ensureFlagExists("ignoreDeclaration", options);
		helper.ensureFlagExists("ignoreInstruction", options);
		helper.ensureFlagExists("ignoreAttributes", options);
		helper.ensureFlagExists("ignoreText", options);
		helper.ensureFlagExists("ignoreComment", options);
		helper.ensureFlagExists("ignoreCdata", options);
		helper.ensureFlagExists("ignoreDoctype", options);
		helper.ensureFlagExists("compact", options);
		helper.ensureFlagExists("indentText", options);
		helper.ensureFlagExists("indentCdata", options);
		helper.ensureFlagExists("indentAttributes", options);
		helper.ensureFlagExists("indentInstruction", options);
		helper.ensureFlagExists("fullTagEmptyElement", options);
		helper.ensureFlagExists("noQuotesForNativeAttributes", options);
		helper.ensureSpacesExists(options);
		if (typeof options.spaces === "number") options.spaces = Array(options.spaces + 1).join(" ");
		helper.ensureKeyExists("declaration", options);
		helper.ensureKeyExists("instruction", options);
		helper.ensureKeyExists("attributes", options);
		helper.ensureKeyExists("text", options);
		helper.ensureKeyExists("comment", options);
		helper.ensureKeyExists("cdata", options);
		helper.ensureKeyExists("doctype", options);
		helper.ensureKeyExists("type", options);
		helper.ensureKeyExists("name", options);
		helper.ensureKeyExists("elements", options);
		helper.checkFnExists("doctype", options);
		helper.checkFnExists("instruction", options);
		helper.checkFnExists("cdata", options);
		helper.checkFnExists("comment", options);
		helper.checkFnExists("text", options);
		helper.checkFnExists("instructionName", options);
		helper.checkFnExists("elementName", options);
		helper.checkFnExists("attributeName", options);
		helper.checkFnExists("attributeValue", options);
		helper.checkFnExists("attributes", options);
		helper.checkFnExists("fullTagEmptyElement", options);
		return options;
	}
	function writeIndentation(options, depth, firstLine) {
		return (!firstLine && options.spaces ? "\n" : "") + Array(depth + 1).join(options.spaces);
	}
	function writeAttributes(attributes, options, depth) {
		if (options.ignoreAttributes) return "";
		if ("attributesFn" in options) attributes = options.attributesFn(attributes, currentElementName, currentElement);
		var key, attr, attrName, quote, result = [];
		for (key in attributes) if (attributes.hasOwnProperty(key) && attributes[key] !== null && attributes[key] !== void 0) {
			quote = options.noQuotesForNativeAttributes && typeof attributes[key] !== "string" ? "" : "\"";
			attr = "" + attributes[key];
			attr = attr.replace(/"/g, "&quot;");
			attrName = "attributeNameFn" in options ? options.attributeNameFn(key, attr, currentElementName, currentElement) : key;
			result.push(options.spaces && options.indentAttributes ? writeIndentation(options, depth + 1, false) : " ");
			result.push(attrName + "=" + quote + ("attributeValueFn" in options ? options.attributeValueFn(attr, key, currentElementName, currentElement) : attr) + quote);
		}
		if (attributes && Object.keys(attributes).length && options.spaces && options.indentAttributes) result.push(writeIndentation(options, depth, false));
		return result.join("");
	}
	function writeDeclaration(declaration, options, depth) {
		currentElement = declaration;
		currentElementName = "xml";
		return options.ignoreDeclaration ? "" : "<?xml" + writeAttributes(declaration[options.attributesKey], options, depth) + "?>";
	}
	function writeInstruction(instruction, options, depth) {
		if (options.ignoreInstruction) return "";
		var key;
		for (key in instruction) if (instruction.hasOwnProperty(key)) break;
		var instructionName = "instructionNameFn" in options ? options.instructionNameFn(key, instruction[key], currentElementName, currentElement) : key;
		if (typeof instruction[key] === "object") {
			currentElement = instruction;
			currentElementName = instructionName;
			return "<?" + instructionName + writeAttributes(instruction[key][options.attributesKey], options, depth) + "?>";
		} else {
			var instructionValue = instruction[key] ? instruction[key] : "";
			if ("instructionFn" in options) instructionValue = options.instructionFn(instructionValue, key, currentElementName, currentElement);
			return "<?" + instructionName + (instructionValue ? " " + instructionValue : "") + "?>";
		}
	}
	function writeComment(comment, options) {
		return options.ignoreComment ? "" : "<!--" + ("commentFn" in options ? options.commentFn(comment, currentElementName, currentElement) : comment) + "-->";
	}
	function writeCdata(cdata, options) {
		return options.ignoreCdata ? "" : "<![CDATA[" + ("cdataFn" in options ? options.cdataFn(cdata, currentElementName, currentElement) : cdata.replace("]]>", "]]]]><![CDATA[>")) + "]]>";
	}
	function writeDoctype(doctype, options) {
		return options.ignoreDoctype ? "" : "<!DOCTYPE " + ("doctypeFn" in options ? options.doctypeFn(doctype, currentElementName, currentElement) : doctype) + ">";
	}
	function writeText(text, options) {
		if (options.ignoreText) return "";
		text = "" + text;
		text = text.replace(/&amp;/g, "&");
		text = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
		return "textFn" in options ? options.textFn(text, currentElementName, currentElement) : text;
	}
	function hasContent(element, options) {
		var i;
		if (element.elements && element.elements.length) for (i = 0; i < element.elements.length; ++i) switch (element.elements[i][options.typeKey]) {
			case "text":
				if (options.indentText) return true;
				break;
			case "cdata":
				if (options.indentCdata) return true;
				break;
			case "instruction":
				if (options.indentInstruction) return true;
				break;
			case "doctype":
			case "comment":
			case "element": return true;
			default: return true;
		}
		return false;
	}
	function writeElement(element, options, depth) {
		currentElement = element;
		currentElementName = element.name;
		var xml = [], elementName = "elementNameFn" in options ? options.elementNameFn(element.name, element) : element.name;
		xml.push("<" + elementName);
		if (element[options.attributesKey]) xml.push(writeAttributes(element[options.attributesKey], options, depth));
		var withClosingTag = element[options.elementsKey] && element[options.elementsKey].length || element[options.attributesKey] && element[options.attributesKey]["xml:space"] === "preserve";
		if (!withClosingTag) {
			if ("fullTagEmptyElementFn" in options) withClosingTag = options.fullTagEmptyElementFn(element.name, element);
			else withClosingTag = options.fullTagEmptyElement;
		}
		if (withClosingTag) {
			xml.push(">");
			if (element[options.elementsKey] && element[options.elementsKey].length) {
				xml.push(writeElements(element[options.elementsKey], options, depth + 1));
				currentElement = element;
				currentElementName = element.name;
			}
			xml.push(options.spaces && hasContent(element, options) ? "\n" + Array(depth + 1).join(options.spaces) : "");
			xml.push("</" + elementName + ">");
		} else xml.push("/>");
		return xml.join("");
	}
	function writeElements(elements, options, depth, firstLine) {
		return elements.reduce(function(xml, element) {
			var indent = writeIndentation(options, depth, firstLine && !xml);
			switch (element.type) {
				case "element": return xml + indent + writeElement(element, options, depth);
				case "comment": return xml + indent + writeComment(element[options.commentKey], options);
				case "doctype": return xml + indent + writeDoctype(element[options.doctypeKey], options);
				case "cdata": return xml + (options.indentCdata ? indent : "") + writeCdata(element[options.cdataKey], options);
				case "text": return xml + (options.indentText ? indent : "") + writeText(element[options.textKey], options);
				case "instruction":
					var instruction = {};
					instruction[element[options.nameKey]] = element[options.attributesKey] ? element : element[options.instructionKey];
					return xml + (options.indentInstruction ? indent : "") + writeInstruction(instruction, options, depth);
			}
		}, "");
	}
	function hasContentCompact(element, options, anyContent) {
		var key;
		for (key in element) if (element.hasOwnProperty(key)) switch (key) {
			case options.parentKey:
			case options.attributesKey: break;
			case options.textKey:
				if (options.indentText || anyContent) return true;
				break;
			case options.cdataKey:
				if (options.indentCdata || anyContent) return true;
				break;
			case options.instructionKey:
				if (options.indentInstruction || anyContent) return true;
				break;
			case options.doctypeKey:
			case options.commentKey: return true;
			default: return true;
		}
		return false;
	}
	function writeElementCompact(element, name, options, depth, indent) {
		currentElement = element;
		currentElementName = name;
		var elementName = "elementNameFn" in options ? options.elementNameFn(name, element) : name;
		if (typeof element === "undefined" || element === null || element === "") return "fullTagEmptyElementFn" in options && options.fullTagEmptyElementFn(name, element) || options.fullTagEmptyElement ? "<" + elementName + "></" + elementName + ">" : "<" + elementName + "/>";
		var xml = [];
		if (name) {
			xml.push("<" + elementName);
			if (typeof element !== "object") {
				xml.push(">" + writeText(element, options) + "</" + elementName + ">");
				return xml.join("");
			}
			if (element[options.attributesKey]) xml.push(writeAttributes(element[options.attributesKey], options, depth));
			var withClosingTag = hasContentCompact(element, options, true) || element[options.attributesKey] && element[options.attributesKey]["xml:space"] === "preserve";
			if (!withClosingTag) {
				if ("fullTagEmptyElementFn" in options) withClosingTag = options.fullTagEmptyElementFn(name, element);
				else withClosingTag = options.fullTagEmptyElement;
			}
			if (withClosingTag) xml.push(">");
			else {
				xml.push("/>");
				return xml.join("");
			}
		}
		xml.push(writeElementsCompact(element, options, depth + 1, false));
		currentElement = element;
		currentElementName = name;
		if (name) xml.push((indent ? writeIndentation(options, depth, false) : "") + "</" + elementName + ">");
		return xml.join("");
	}
	function writeElementsCompact(element, options, depth, firstLine) {
		var i, key, nodes, xml = [];
		for (key in element) if (element.hasOwnProperty(key)) {
			nodes = isArray(element[key]) ? element[key] : [element[key]];
			for (i = 0; i < nodes.length; ++i) {
				switch (key) {
					case options.declarationKey:
						xml.push(writeDeclaration(nodes[i], options, depth));
						break;
					case options.instructionKey:
						xml.push((options.indentInstruction ? writeIndentation(options, depth, firstLine) : "") + writeInstruction(nodes[i], options, depth));
						break;
					case options.attributesKey:
					case options.parentKey: break;
					case options.textKey:
						xml.push((options.indentText ? writeIndentation(options, depth, firstLine) : "") + writeText(nodes[i], options));
						break;
					case options.cdataKey:
						xml.push((options.indentCdata ? writeIndentation(options, depth, firstLine) : "") + writeCdata(nodes[i], options));
						break;
					case options.doctypeKey:
						xml.push(writeIndentation(options, depth, firstLine) + writeDoctype(nodes[i], options));
						break;
					case options.commentKey:
						xml.push(writeIndentation(options, depth, firstLine) + writeComment(nodes[i], options));
						break;
					default: xml.push(writeIndentation(options, depth, firstLine) + writeElementCompact(nodes[i], key, options, depth, hasContentCompact(nodes[i], options)));
				}
				firstLine = firstLine && !xml.length;
			}
		}
		return xml.join("");
	}
	module.exports = function(js, options) {
		options = validateOptions(options);
		var xml = [];
		currentElement = js;
		currentElementName = "_root_";
		if (options.compact) xml.push(writeElementsCompact(js, options, 0, true));
		else {
			if (js[options.declarationKey]) xml.push(writeDeclaration(js[options.declarationKey], options, 0));
			if (js[options.elementsKey] && js[options.elementsKey].length) xml.push(writeElements(js[options.elementsKey], options, 0, !xml.length));
		}
		return xml.join("");
	};
}));
//#endregion
//#region node_modules/.pnpm/xml-js@1.6.11/node_modules/xml-js/lib/json2xml.js
var require_json2xml = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var js2xml = require_js2xml();
	module.exports = function(json, options) {
		if (json instanceof Buffer) json = json.toString();
		var js = null;
		if (typeof json === "string") try {
			js = JSON.parse(json);
		} catch (e) {
			throw new Error("The JSON structure is invalid");
		}
		else js = json;
		return js2xml(js, options);
	};
}));
//#endregion
//#region src/util/fetch.ts
var import_lib = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = {
		xml2js: require_xml2js(),
		xml2json: require_xml2json(),
		js2xml: require_js2xml(),
		json2xml: require_json2xml()
	};
})))());
/**
* Resolve the runtime `fetch` implementation.
*
* All supported runtimes expose a standards-compliant `fetch` on
* `globalThis`:
*   - Node.js >= 18 (the minimum declared in package.json#engines)
*   - Modern browsers
*   - Bun (all versions)
*   - Deno (all versions)
*   - Cloudflare Workers, Electron, KaiOS 3+
*
* Exotic hosts without a global `fetch` must either install a polyfill on
* `globalThis` before making a request, or pass their own `fetch`
* implementation to `createDAVClient`, the `DAVClient` constructor, or the
* individual request helpers.
*/
const fetch = (...args) => {
	if (typeof globalThis !== "undefined" && typeof globalThis.fetch === "function") return globalThis.fetch(...args);
	throw new Error("tsdav: global fetch is not available in this runtime. Upgrade to Node.js >= 18, run under a browser/Bun/Deno, or install a fetch polyfill on globalThis before making a request. You can also pass a custom `fetch` implementation to `createDAVClient`, `DAVClient`, or individual request helpers.");
};
//#endregion
//#region src/util/camelCase.ts
const camelCase = (str) => str.replace(/[-_]+(\w?)/g, (_m, c) => c ? c.toUpperCase() : "");
//#endregion
//#region src/util/typeHelpers.ts
function hasFields(obj, fields) {
	if (!obj) return false;
	const inObj = (object) => object != null && fields.every((f) => object[f]);
	if (Array.isArray(obj)) return obj.length > 0 && obj.every((o) => inObj(o));
	return inObj(obj);
}
const findMissingFieldNames = (obj, fields) => {
	if (!obj || typeof obj !== "object") return fields.map((f) => f.toString()).join(",");
	return fields.reduce((prev, curr) => obj[curr] ? prev : `${prev.length ? `${prev},` : ""}${curr.toString()}`, "");
};
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
//#endregion
//#region src/util/xml.ts
const davNamespaces = new Set(Object.values(DAVNamespace));
const standardNamespaces = new Map([
	...[
		"multistatus",
		"response",
		"propstat",
		"prop",
		"href",
		"status",
		"error",
		"responsedescription",
		"resourcetype",
		"collection",
		"getetag",
		"displayname",
		"syncToken",
		"supportedReportSet",
		"supportedReport",
		"report",
		"currentUserPrincipal"
	].map((name) => [name, "DAV:"]),
	...[
		"calendarData",
		"calendar",
		"calendarDescription",
		"calendarTimezone",
		"calendarHomeSet",
		"calendarUserAddressSet",
		"supportedCalendarComponentSet",
		"comp"
	].map((name) => [name, "urn:ietf:params:xml:ns:caldav"]),
	...[
		"addressData",
		"addressbook",
		"addressbookHomeSet"
	].map((name) => [name, "urn:ietf:params:xml:ns:carddav"]),
	["getctag", "http://calendarserver.org/ns/"],
	["calendarColor", "http://apple.com/ns/ical/"]
]);
const normalizedKey = (name, namespace) => {
	const localName = camelCase(name.replace(/^.*:/, ""));
	const standardNamespace = standardNamespaces.get(localName);
	return namespace && standardNamespace && namespace !== standardNamespace ? `{${namespace}}${localName}` : localName;
};
const normalizeElement = (element, inheritedNamespaces) => {
	const namespaceContext = Object.assign(Object.create(null), inheritedNamespaces);
	const attributes = Object.create(null);
	for (const [name, value] of Object.entries(element.attributes ?? {})) {
		if (name === "xmlns" || name.startsWith("xmlns:")) namespaceContext[name === "xmlns" ? "" : name.slice(6)] = String(value);
		if (name !== "xmlns") attributes[name] = value;
	}
	const name = element.name ?? "";
	const separator = name.indexOf(":");
	const namespace = namespaceContext[separator === -1 ? "" : name.slice(0, separator)] ?? "";
	const children = element.elements ?? [];
	const elements = children.filter((child) => child.type === "element");
	const text = children.filter((child) => child.type === "text" || child.type === "cdata").map((child) => String(child.text ?? child.cdata ?? "")).join("");
	const value = {};
	const namespaces = Object.create(null);
	if (Object.keys(attributes).length) value._attributes = attributes;
	if (!elements.length) {
		const hasText = children.some((child) => child.type === "text");
		const hasCdata = children.some((child) => child.type === "cdata");
		if (hasText) return {
			value: text,
			namespace,
			namespaces
		};
		if (hasCdata) value._cdata = text;
		return {
			value,
			namespace,
			namespaces
		};
	}
	if (text.trim()) value._text = text;
	for (const child of elements) {
		const normalized = normalizeElement(child, namespaceContext);
		const localName = camelCase((child.name ?? "").replace(/^.*:/, ""));
		let key = normalizedKey(child.name ?? "", normalized.namespace);
		const previousNamespace = namespaces[key];
		if (hasOwn(value, key) && previousNamespace !== normalized.namespace) {
			if (davNamespaces.has(normalized.namespace) && !davNamespaces.has(previousNamespace)) {
				const previousKey = `{${previousNamespace}}${localName}`;
				Object.defineProperty(value, previousKey, {
					value: value[key],
					enumerable: true,
					configurable: true,
					writable: true
				});
				namespaces[previousKey] = previousNamespace;
				delete value[key];
			} else key = `{${normalized.namespace}}${localName}`;
		}
		if (hasOwn(value, key)) {
			if (Array.isArray(value[key])) value[key].push(normalized.value);
			else value[key] = [value[key], normalized.value];
		} else Object.defineProperty(value, key, {
			value: normalized.value,
			enumerable: true,
			configurable: true,
			writable: true
		});
		namespaces[key] = normalized.namespace;
		if (localName === "prop" && normalized.namespace === "DAV:") value.propNamespaces = normalized.namespaces;
	}
	return {
		value,
		namespace,
		namespaces
	};
};
/** Preserve XML text order before normalizing DAV names to the existing compact shape. */
const parseDAVXML = (xml) => {
	const document = import_lib.default.xml2js(xml, {
		compact: false,
		ignoreDeclaration: true
	});
	const result = {};
	for (const element of document.elements ?? []) {
		if (element.type !== "element") continue;
		const normalized = normalizeElement(element, {});
		const key = normalizedKey(element.name ?? "", normalized.namespace);
		Object.defineProperty(result, key, {
			value: normalized.value,
			enumerable: true,
			configurable: true,
			writable: true
		});
	}
	return result;
};
/** Keep same-name properties from distinct namespaces across propstat groups. */
const mergeDAVProps = (propStats) => {
	const groups = /* @__PURE__ */ new Map();
	for (const stat of propStats) {
		if (!stat.ok) continue;
		for (const [name, value] of Object.entries(stat.props)) {
			const namespaces = groups.get(name) ?? /* @__PURE__ */ new Map();
			namespaces.set(stat.namespaces?.[name] ?? "", value);
			groups.set(name, namespaces);
		}
	}
	const props = {};
	for (const [name, namespaces] of groups) {
		const primary = [...namespaces.keys()].find((namespace) => davNamespaces.has(namespace)) ?? namespaces.keys().next().value;
		for (const [namespace, value] of namespaces) Object.defineProperty(props, namespace === primary ? name : `{${namespace}}${name}`, {
			value,
			enumerable: true,
			configurable: true,
			writable: true
		});
	}
	return props;
};
//#endregion
//#region src/util/percentEncoding.ts
/**
* Encode every path segment the same way, so hrefs that differ only in
* percent-encoding (`a@b` and `a%40b`, `%2f` and `%2F`) compare equal.
* Only for comparisons: servers may expect the original form in requests.
*/
const normalizePercentEncoding = (href) => {
	let url;
	try {
		url = new URL(href);
	} catch {
		return href;
	}
	url.pathname = url.pathname.split("/").map((segment) => {
		try {
			return encodeURIComponent(decodeURIComponent(segment));
		} catch {
			return segment;
		}
	}).join("/");
	return url.href;
};
//#endregion
//#region src/util/requestHelpers.ts
var requestHelpers_exports = /* @__PURE__ */ __exportAll({
	cleanupFalsy: () => cleanupFalsy,
	conditionalParam: () => conditionalParam,
	ensureTrailingSlash: () => ensureTrailingSlash,
	excludeHeaders: () => excludeHeaders,
	getDAVAttribute: () => getDAVAttribute,
	mergeHeaders: () => mergeHeaders,
	urlContains: () => urlContains,
	urlEquals: () => urlEquals,
	urlMatches: () => urlMatches
});
const normalizeUrl = (url) => {
	const trimmed = url.trim();
	return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
};
/** Ensure a directory or collection URL ends with a trailing slash for relative resolution. */
const ensureTrailingSlash = (url) => {
	const trimmed = url.trim();
	const suffixIndex = trimmed.search(/[?#]/);
	const pathname = suffixIndex === -1 ? trimmed : trimmed.slice(0, suffixIndex);
	const suffix = suffixIndex === -1 ? "" : trimmed.slice(suffixIndex);
	return `${pathname.endsWith("/") ? pathname : `${pathname}/`}${suffix}`;
};
/**
* Strict URL equality after trimming whitespace and a single trailing slash.
* Two URLs are equal if and only if their normalized forms are identical.
*/
const urlEquals = (urlA, urlB) => {
	if (!urlA && !urlB) return true;
	if (!urlA || !urlB) return false;
	return normalizeUrl(urlA) === normalizeUrl(urlB);
};
/**
* Loose URL containment check used for matching DAV responses against known
* collection/principal URLs. Tolerates trailing slashes and partial vs. full
* URLs (e.g. "www.example.com" vs. "https://www.example.com/").
*
* NOTE: this is intentionally permissive to accommodate DAV servers that
* return hrefs as paths instead of full URLs. Callers MUST only compare URLs
* at the same hierarchy level (collection-to-collection, object-to-object).
* Comparing a collection URL against an object URL will produce false
* positives because the collection URL is a prefix of the object URL.
*/
const urlContains = (urlA, urlB) => {
	if (!urlA && !urlB) return true;
	if (!urlA || !urlB) return false;
	const strippedUrlA = normalizeUrl(urlA);
	const strippedUrlB = normalizeUrl(urlB);
	return strippedUrlA.includes(strippedUrlB) || strippedUrlB.includes(strippedUrlA);
};
/**
* Compare two DAV hrefs as resource identifiers after resolving relative
* hrefs against the same collection or account URL.
*/
const urlMatches = (urlA, urlB, baseUrl) => {
	if (!urlA || !urlB || !baseUrl) return urlEquals(urlA, urlB);
	try {
		return urlEquals(normalizePercentEncoding(new URL(urlA, baseUrl).href), normalizePercentEncoding(new URL(urlB, baseUrl).href));
	} catch {
		return urlEquals(urlA, urlB);
	}
};
const getDAVAttribute = (nsArr) => nsArr.reduce((prev, curr) => ({
	...prev,
	[DAVAttributeMap[curr]]: curr
}), {});
const cleanupFalsy = (obj) => Object.entries(obj).reduce((prev, [key, value]) => {
	if (value) return {
		...prev,
		[key]: value
	};
	return prev;
}, {});
const conditionalParam = (key, param) => {
	if (param) return { [key]: param };
	return {};
};
const excludeHeaders = (headers, headersToExclude) => {
	if (!headers) return {};
	if (!headersToExclude || headersToExclude.length === 0) return headers;
	const excludeSet = new Set(headersToExclude.map((h) => h.toLowerCase()));
	return Object.fromEntries(Object.entries(headers).filter(([key]) => !excludeSet.has(key.toLowerCase())));
};
/** Merge all valid HeadersInit forms with case-insensitive last-write-wins semantics. */
const mergeHeaders = (...headerSources) => {
	const headersByLowercaseName = /* @__PURE__ */ new Map();
	const setHeader = (name, value) => {
		headersByLowercaseName.set(name.toLowerCase(), [name, value]);
	};
	for (const source of headerSources) {
		if (!source) continue;
		if (Array.isArray(source)) {
			for (const [name, value] of source) setHeader(name, value);
			continue;
		}
		if (typeof source.forEach === "function") {
			source.forEach((value, name) => {
				setHeader(name, value);
			});
			continue;
		}
		for (const [name, value] of Object.entries(source)) setHeader(name, value);
	}
	return Object.fromEntries(headersByLowercaseName.values());
};
//#endregion
//#region src/util/syncHelpers.ts
/** Stable keys for linear-time DAV resource comparisons. */
const getDAVUrlKey = (url, baseUrl) => {
	let resolved;
	try {
		resolved = normalizePercentEncoding(new URL(url, ensureTrailingSlash(baseUrl)).href);
	} catch {
		resolved = url.trim();
	}
	return resolved.endsWith("/") ? resolved.slice(0, -1) : resolved;
};
const diffDAVObjects = (local, remote, baseUrl, incremental = false, deletedObjects = []) => {
	const localByUrl = new Map(local.map((object) => [getDAVUrlKey(object.url, baseUrl), object]));
	const remoteByUrl = new Map(remote.map((object) => [getDAVUrlKey(object.url, baseUrl), object]));
	const deleted = incremental ? deletedObjects : local.filter((object) => !remoteByUrl.has(getDAVUrlKey(object.url, baseUrl)));
	const deletedUrls = new Set(deleted.map((object) => getDAVUrlKey(object.url, baseUrl)));
	const created = remote.filter((object) => !localByUrl.has(getDAVUrlKey(object.url, baseUrl)));
	const updated = [];
	const unchanged = [];
	for (const object of local) {
		const key = getDAVUrlKey(object.url, baseUrl);
		if (deletedUrls.has(key)) continue;
		const found = remoteByUrl.get(key);
		if (found != null && (found.etag !== object.etag || (incremental || found.etag == null || object.etag == null) && found.data !== void 0 && found.data !== object.data)) updated.push(found);
		else if (found || incremental) unchanged.push(object);
	}
	return {
		created,
		updated,
		deleted,
		unchanged
	};
};
//#endregion
//#region src/util/responseHelpers.ts
const assertDAVResponses = (responses, context) => {
	const failed = responses.find((response) => !response.ok || response.status >= 400);
	if (failed) throw new Error(`${context}: ${failed.status} ${failed.statusText}`);
};
const assertDAVMultistatus = (responses, context) => {
	assertDAVResponses(responses, context);
	if (responses.some((response) => response.raw != null && !response.raw.multistatus)) throw new Error(`${context}: expected a DAV multistatus response`);
	if (responses.some((response) => response.raw?.multistatus?.response && (typeof response.href !== "string" || !response.href))) throw new Error(`${context}: missing href in DAV response`);
};
/**
* Select the target response from a Depth: 0 PROPFIND.
*
* Per RFC 4918 §9.1 and §10.2, a Depth: 0 PROPFIND applies only to the
* Request-URI. Some servers (e.g. cPanel CalDAV on principal URLs) return a
* single 207 response whose `<D:href>` does not match the Request-URI.
* Prefer an href match, and fall back to the lone response when only one was
* returned (ignoring empty `<D:multistatus/>` wrappers).
*/
const findDepthZeroResponse = (responses, targetUrl) => {
	const matched = responses.find((response) => urlMatches(targetUrl, response.href, targetUrl) || urlMatches(targetUrl, response.href, ensureTrailingSlash(targetUrl)));
	if (matched) return matched;
	if (responses.length !== 1) return void 0;
	const [only] = responses;
	if (only.raw?.multistatus && !only.raw.multistatus.response) return;
	return only;
};
const assertDAVDiscovery = (responses, context) => {
	assertDAVResponses(responses, context);
	for (const response of responses) {
		if (response.raw?.multistatus && !response.raw.multistatus.response) continue;
		assertDAVProperty(response, "resourcetype", context);
		if (!response.props || !hasOwn(response.props, "resourcetype") || typeof response.href !== "string" || !response.href) throw new Error(`${context}: missing resourcetype or href in DAV multistatus response`);
	}
};
const assertDAVProperty = (response, name, context) => {
	const failed = response.propStats?.find((stat) => !stat.ok && hasOwn(stat.props, name));
	if (failed && !hasOwn(response.props ?? {}, name)) throw new Error(`${context}: ${name} returned ${failed.status} ${failed.statusText}`);
};
const assertDAVObjectResponses = (responses, property, objectUrls, baseUrl, context) => {
	assertDAVResponses(responses, context);
	const fetchedUrls = /* @__PURE__ */ new Set();
	for (const response of responses) {
		assertDAVProperty(response, property, context);
		if (!response.href || typeof (response.props?.[property]?._cdata ?? response.props?.[property]) !== "string") throw new Error(`${context}: missing ${property} or href`);
		fetchedUrls.add(getDAVUrlKey(response.href, baseUrl));
	}
	const withoutQuery = (url) => getDAVUrlKey(url.replace(/\?.*$/, ""), baseUrl);
	const countsByPath = /* @__PURE__ */ new Map();
	for (const url of objectUrls) {
		const key = withoutQuery(url);
		countsByPath.set(key, (countsByPath.get(key) ?? 0) + 1);
	}
	if (objectUrls.some((url) => !fetchedUrls.has(getDAVUrlKey(url, baseUrl)) && !(countsByPath.get(withoutQuery(url)) === 1 && fetchedUrls.has(withoutQuery(url))))) throw new Error(`${context}: incomplete response`);
};
const getDAVText = (value) => {
	const text = typeof value === "string" || typeof value === "number" ? String(value) : value?._cdata ?? value?._text;
	return typeof text === "string" ? text : void 0;
};
//#endregion
//#region src/request.ts
var request_exports = /* @__PURE__ */ __exportAll({
	createObject: () => createObject,
	davRequest: () => davRequest,
	deleteObject: () => deleteObject,
	propfind: () => propfind,
	updateObject: () => updateObject
});
const debug$6 = (0, import_browser.default)("tsdav:request");
const parseStatusLine = (statusLine) => {
	const text = getDAVText(statusLine)?.trim() ?? "";
	const match = /^\S+\s+(?<status>\d{3})(?:\s+(?<statusText>.*))?$/.exec(text);
	const status = match?.groups?.status;
	const statusText = match?.groups?.statusText;
	return status ? {
		status: Number.parseInt(status, 10),
		statusText: statusText ?? ""
	} : void 0;
};
const davRequest = async (params) => {
	const { url, init, convertIncoming = true, parseOutgoing = true, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers = {}, body, namespace, method, attributes } = init;
	let processedBody = body;
	if (attributes && body != null && typeof body === "object" && !Array.isArray(body)) processedBody = Object.fromEntries(Object.entries(body).map(([key, value]) => {
		if (value && typeof value === "object" && !Array.isArray(value)) {
			const element = value;
			return [key, {
				...element,
				_attributes: {
					...attributes,
					...element._attributes
				}
			}];
		}
		return [key, value];
	}));
	const xmlBody = convertIncoming && body != null ? typeof body === "string" ? body : import_lib.default.js2xml({
		_declaration: { _attributes: {
			version: "1.0",
			encoding: "utf-8"
		} },
		...processedBody
	}, {
		compact: true,
		spaces: 2,
		elementNameFn: (name) => {
			if (namespace && !/^.+:.+/.test(name)) return `${namespace}:${name}`;
			return name;
		}
	}) : body;
	const fetchOptionsWithoutHeaders = { ...fetchOptions };
	delete fetchOptionsWithoutHeaders.headers;
	const mergedHeaders = excludeHeaders(mergeHeaders(xmlBody != null ? { "Content-Type": "text/xml;charset=UTF-8" } : void 0, cleanupFalsy(headers), fetchOptions.headers), headersToExclude);
	const davResponse = await requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		headers: mergedHeaders,
		body: xmlBody,
		method
	});
	const resText = await davResponse.text();
	if (!davResponse.ok || !davResponse.headers.get("content-type")?.toLowerCase().includes("xml") || !parseOutgoing || !resText) return [{
		href: davResponse.url,
		ok: davResponse.ok,
		status: davResponse.status,
		statusText: davResponse.statusText,
		raw: resText
	}];
	let result;
	try {
		result = parseDAVXML(resText);
	} catch (e) {
		debug$6(`Failed to parse DAV response XML: ${e.message}`);
		return [{
			href: davResponse.url,
			ok: false,
			status: davResponse.status,
			statusText: davResponse.statusText,
			raw: resText,
			parseError: e.message
		}];
	}
	if (!result?.multistatus) return [{
		href: davResponse.url,
		ok: davResponse.ok,
		status: davResponse.status,
		statusText: davResponse.statusText,
		raw: result
	}];
	return (Array.isArray(result.multistatus.response) ? result.multistatus.response : [result.multistatus.response]).flatMap((responseBody) => {
		if (!responseBody) return [{
			raw: result,
			status: davResponse.status,
			statusText: davResponse.statusText,
			ok: davResponse.ok
		}];
		const propStats = (Array.isArray(responseBody.propstat) ? responseBody.propstat : responseBody.propstat ? [responseBody.propstat] : []).map((stat) => {
			const parsed = parseStatusLine(stat.status);
			const status = parsed?.status ?? 0;
			return {
				props: stat.prop ?? {},
				namespaces: stat.propNamespaces,
				status,
				statusText: parsed?.statusText ?? "Invalid DAV property status",
				ok: status >= 200 && status < 300,
				error: stat.error,
				responsedescription: stat.responsedescription
			};
		});
		const failedStatus = propStats.length > 0 && propStats.every((stat) => !stat.ok) ? propStats[0] : void 0;
		const parsedStatus = parseStatusLine(responseBody.status) ?? failedStatus;
		const status = parsedStatus?.status ?? davResponse.status;
		const mergedProps = mergeDAVProps(propStats);
		return (Array.isArray(responseBody.href) ? responseBody.href : [responseBody.href]).map((rawHref) => ({
			raw: result,
			href: getDAVText(rawHref),
			status,
			statusText: parsedStatus?.statusText ?? davResponse.statusText,
			ok: status >= 200 && status < 300,
			error: responseBody.error,
			responsedescription: responseBody.responsedescription,
			propStats,
			props: mergedProps
		}));
	});
};
const propfind = async (params) => {
	const { url, props, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "PROPFIND",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: "d",
			body: { propfind: {
				_attributes: getDAVAttribute([
					"urn:ietf:params:xml:ns:caldav",
					"http://apple.com/ns/ical/",
					"http://calendarserver.org/ns/",
					"urn:ietf:params:xml:ns:carddav",
					"DAV:"
				]),
				prop: props
			} }
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const createObject = async (params) => {
	const { url, data, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	return requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		method: "PUT",
		body: data,
		headers: excludeHeaders(mergeHeaders(headers, fetchHeaders), headersToExclude)
	});
};
const updateObject = async (params) => {
	const { url, data, etag, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	return requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		method: "PUT",
		body: data,
		headers: excludeHeaders(mergeHeaders(cleanupFalsy({
			"If-Match": etag,
			...headers
		}), fetchHeaders), headersToExclude)
	});
};
const deleteObject = async (params) => {
	const { url, headers, etag, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	return requestFetch(url, {
		...fetchOptionsWithoutHeaders,
		method: "DELETE",
		headers: excludeHeaders(mergeHeaders(cleanupFalsy({
			"If-Match": etag,
			...headers
		}), fetchHeaders), headersToExclude)
	});
};
//#endregion
//#region src/collection.ts
var collection_exports = /* @__PURE__ */ __exportAll({
	collectionQuery: () => collectionQuery,
	isCollectionDirty: () => isCollectionDirty,
	makeCollection: () => makeCollection,
	smartCollectionSync: () => smartCollectionSync,
	smartCollectionSyncDetailed: () => smartCollectionSyncDetailed,
	supportedReportSet: () => supportedReportSet,
	syncCollection: () => syncCollection
});
const debug$5 = (0, import_browser.default)("tsdav:collection");
/** Match a collection's self-href under both standard RFC 3986 and directory-base resolution. */
const collectionUrlMatches = (collectionUrl, href) => urlMatches(collectionUrl, href, collectionUrl) || urlMatches(collectionUrl, href, ensureTrailingSlash(collectionUrl));
const resolveDAVHref = (href, baseUrl) => {
	try {
		return new URL(href, ensureTrailingSlash(baseUrl)).href;
	} catch {
		return href;
	}
};
const collectionQuery = async (params) => {
	const { url, body, depth, defaultNamespace = "d", headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const queryResults = await davRequest({
		url,
		init: {
			method: "REPORT",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: defaultNamespace,
			body
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const emptyNotFound = queryResults[0];
	if (defaultNamespace === "c" && body?.["calendar-query"] != null && queryResults.length === 1 && emptyNotFound && emptyNotFound.status === 404 && collectionUrlMatches(url, emptyNotFound.href) && !emptyNotFound.error && Object.keys(emptyNotFound.props ?? {}).length === 0 && typeof emptyNotFound.raw === "object" && emptyNotFound.raw !== null && emptyNotFound.raw.multistatus?.response?.propstat == null) return [];
	const errorResponse = queryResults.find((res) => !res.ok || res.status && res.status >= 400);
	if (errorResponse) throw new Error(`Collection query failed: ${errorResponse.status} ${errorResponse.statusText}. ${typeof errorResponse.raw === "string" ? `Raw response: ${errorResponse.raw.slice(0, 4096)}` : ""}`);
	if ((body?.["calendar-query"] || body?.["calendar-multiget"] || body?.["addressbook-query"] || body?.["addressbook-multiget"]) && queryResults.some((response) => !response.raw?.multistatus)) throw new Error("Collection query failed: expected a DAV multistatus response");
	if ((body?.["calendar-query"] || body?.["calendar-multiget"] || body?.["addressbook-query"] || body?.["addressbook-multiget"]) && queryResults.some((response) => response.raw?.multistatus?.response && (typeof response.href !== "string" || !response.href))) throw new Error("Collection query failed: missing href in DAV response");
	const firstQueryResult = queryResults[0];
	if (queryResults.length === 1 && firstQueryResult && (!firstQueryResult.raw || firstQueryResult.raw.multistatus && !firstQueryResult.raw.multistatus.response) && firstQueryResult.status && firstQueryResult.status < 300) return [];
	return queryResults;
};
const makeCollection = async (params) => {
	const { url, props, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "MKCOL",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: "d",
			body: props ? { mkcol: {
				_attributes: getDAVAttribute([
					"DAV:",
					"urn:ietf:params:xml:ns:caldav",
					"urn:ietf:params:xml:ns:carddav",
					"http://calendarserver.org/ns/",
					"http://apple.com/ns/ical/"
				]),
				set: { prop: props }
			} } : void 0
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const supportedReportSet = async (params) => {
	const { collection, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const res = await propfind({
		url: collection.url,
		props: { [`d:supported-report-set`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const supportedReport = findDepthZeroResponse(res, collection.url)?.props?.supportedReportSet?.supportedReport;
	if (!supportedReport) return [];
	return (Array.isArray(supportedReport) ? supportedReport : [supportedReport]).map((sr) => sr?.report ? Object.keys(sr.report).find((key) => !key.startsWith("_")) : void 0).filter((name) => typeof name === "string" && name.length > 0);
};
const isCollectionDirty = async (params) => {
	const { collection, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const responses = await propfind({
		url: collection.url,
		props: { [`cs:getctag`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const res = findDepthZeroResponse(responses, collection.url);
	if (!res) throw new Error("Collection does not exist on server");
	const unavailableCtag = res.propStats?.length && res.propStats.every((stat) => stat.status === 404 && hasOwn(stat.props, "getctag"));
	if (!res.ok && !unavailableCtag) throw new Error(`Collection status check failed: ${res.status} ${res.statusText}`);
	if (res.raw != null && !res.raw.multistatus) throw new Error("Collection status check failed: expected a DAV multistatus response");
	const remoteCtag = getDAVText(res.props?.getctag);
	return {
		isDirty: collection.ctag == null || remoteCtag == null || `${collection.ctag}` !== `${remoteCtag}`,
		newCtag: remoteCtag
	};
};
/**
* This is for webdav sync-collection only
*/
const syncCollection = (params) => {
	const { url, props, headers, syncLevel, syncToken, headersToExclude, fetchOptions, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "REPORT",
			namespace: "d",
			headers: excludeHeaders({ ...headers }, headersToExclude),
			body: { "sync-collection": {
				_attributes: getDAVAttribute([
					"urn:ietf:params:xml:ns:caldav",
					"urn:ietf:params:xml:ns:carddav",
					"DAV:"
				]),
				"sync-level": syncLevel,
				"sync-token": syncToken,
				[`d:prop`]: props
			} }
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
/** remote collection to local */
const smartCollectionSync = async (params) => {
	const { collection, method, headers, headersToExclude, account, detailedResult, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["accountType", "homeUrl"];
	if (!account || !hasFields(account, requiredFields)) {
		if (!account) throw new Error("no account for smartCollectionSync");
		throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before smartCollectionSync`);
	}
	const syncMethod = method ?? (collection.reports?.includes("syncCollection") ? "webdav" : "basic");
	debug$5(`smart collection sync with type ${account.accountType} and method ${syncMethod}`);
	if (syncMethod === "webdav") {
		const requestSync = (syncToken) => syncCollection({
			url: collection.url,
			props: { [`d:getetag`]: {} },
			syncLevel: 1,
			syncToken,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
		let syncToken = collection.syncToken;
		let result = await requestSync(syncToken);
		const hasValidSyncTokenError = (response) => {
			if (typeof response.raw === "string") return response.raw.includes("valid-sync-token");
			if (hasOwn(response.error ?? {}, "validSyncToken")) return true;
			return Boolean(response.propStats?.some((stat) => hasOwn(stat.error ?? {}, "validSyncToken")));
		};
		if (syncToken && result.length === 1 && result[0].status >= 400 && result[0].status < 500 && hasValidSyncTokenError(result[0])) {
			debug$5("sync token rejected by server, starting a full sync");
			syncToken = void 0;
			result = await requestSync(syncToken);
		}
		const isObjectResponse = (r) => {
			return typeof r.href === "string" && getDAVUrlKey(r.href, collection.url) !== getDAVUrlKey(collection.url, collection.url) && !hasOwn(r.props?.resourcetype ?? {}, "collection");
		};
		const isDeletedObjectResponse = (r) => r.status === 404 && !r.propStats?.length && isObjectResponse(r);
		const isUnavailableEtagPropStat = (r) => Boolean(r.propStats?.length) && isObjectResponse(r) && Boolean(r.propStats?.every((stat) => stat.status === 404 && hasOwn(stat.props, "getetag") && Object.keys(stat.props).every((k) => k === "getetag" || k.startsWith("_"))));
		const errorResponse = result.find((r) => (!r.ok || r.status >= 400) && !isDeletedObjectResponse(r) && !isUnavailableEtagPropStat(r));
		if (errorResponse) throw new Error(`Collection sync failed: ${errorResponse.status} ${errorResponse.statusText}`);
		if (result.some((response) => response.raw != null && !response.raw.multistatus)) throw new Error("Collection sync failed: expected a DAV multistatus response");
		if (result.some((response) => response.raw?.multistatus?.response && (typeof response.href !== "string" || !response.href))) throw new Error("Collection sync failed: missing href in DAV response");
		const objectResponses = result.filter(isObjectResponse);
		const changedObjectUrls = objectResponses.filter((o) => !isDeletedObjectResponse(o)).map((r) => r.href);
		const deletedObjectUrls = objectResponses.filter((o) => isDeletedObjectResponse(o)).map((r) => r.href);
		const objectMultiGet = collection.objectMultiGet;
		if (changedObjectUrls.length > 0 && !objectMultiGet) throw new Error("collection.objectMultiGet is required for webdav sync changes");
		const multiGetObjectResponse = changedObjectUrls.length ? await objectMultiGet?.({
			url: collection.url,
			props: {
				[`d:getetag`]: {},
				[`${account.accountType === "caldav" ? "c" : "card"}:${account.accountType === "caldav" ? "calendar-data" : "address-data"}`]: {}
			},
			objectUrls: changedObjectUrls,
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		}) ?? [] : [];
		assertDAVObjectResponses(multiGetObjectResponse, account.accountType === "caldav" ? "calendarData" : "addressData", changedObjectUrls, collection.url, "Collection sync multi-get failed");
		const remoteObjects = multiGetObjectResponse.map((res) => {
			return {
				url: resolveDAVHref(res.href ?? "", collection.url),
				etag: getDAVText(res.props?.getetag),
				data: account?.accountType === "caldav" ? res.props?.calendarData?._cdata ?? res.props?.calendarData : res.props?.addressData?._cdata ?? res.props?.addressData
			};
		});
		const localObjects = collection.objects ?? [];
		const deletedObjects = deletedObjectUrls.map((url) => ({
			url: resolveDAVHref(url, collection.url),
			etag: ""
		}));
		const { created, updated, deleted, unchanged } = diffDAVObjects(localObjects, remoteObjects, collection.url, Boolean(syncToken), deletedObjects);
		return {
			...collection,
			objects: detailedResult ? {
				created,
				updated,
				deleted
			} : [
				...unchanged,
				...created,
				...updated
			],
			syncToken: getDAVText(result[0]?.raw?.multistatus?.syncToken) ?? collection.syncToken
		};
	}
	if (syncMethod === "basic") {
		const { isDirty, newCtag } = await isCollectionDirty({
			collection,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
		if (!isDirty) return detailedResult ? {
			...collection,
			objects: {
				created: [],
				updated: [],
				deleted: []
			}
		} : collection;
		const localObjects = collection.objects ?? [];
		if (!collection.fetchObjects) throw new Error("collection.fetchObjects is required for basic sync changes");
		const remoteObjects = await collection.fetchObjects({
			collection,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		}) ?? [];
		const { created, updated, deleted, unchanged } = diffDAVObjects(localObjects, remoteObjects, collection.url);
		return {
			...collection,
			objects: detailedResult ? {
				created,
				updated,
				deleted
			} : [
				...unchanged,
				...created,
				...updated
			],
			ctag: newCtag
		};
	}
	return detailedResult ? {
		...collection,
		objects: {
			created: [],
			updated: [],
			deleted: []
		}
	} : collection;
};
const smartCollectionSyncDetailed = async (params) => smartCollectionSync({
	...params,
	detailedResult: true
});
//#endregion
//#region src/util/objectUrl.ts
/**
* Resolve a new object's URL from its collection URL and file name.
*
* The file name is one path segment, not a relative URL: `?`, `#`, `\`, a
* stray `%`, and whitespace or control characters are percent-encoded, and the
* `./` prefix keeps a name like `urn:uuid:1.ics` from parsing as a URL scheme.
* Valid percent-escapes are kept, so already-encoded names are not encoded twice.
*/
const getObjectUrl = (collectionUrl, filename) => {
	if (!filename || filename.includes("/") || /^(?:\.|%2e){1,2}$/i.test(filename)) throw new Error(`Invalid object filename "${filename}": expected a single path segment`);
	const segment = filename.replace(/%(?![\da-f]{2})|[?#\\\x00-\x20\x7f]/gi, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);
	return new URL(`./${segment}`, ensureTrailingSlash(collectionUrl)).href;
};
//#endregion
//#region src/addressBook.ts
var addressBook_exports = /* @__PURE__ */ __exportAll({
	addressBookMultiGet: () => addressBookMultiGet,
	addressBookQuery: () => addressBookQuery,
	createVCard: () => createVCard,
	deleteVCard: () => deleteVCard,
	fetchAddressBooks: () => fetchAddressBooks,
	fetchVCards: () => fetchVCards,
	updateVCard: () => updateVCard
});
const debug$4 = (0, import_browser.default)("tsdav:addressBook");
const addressBookQuery = async (params) => {
	const { url, props, filters, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "addressbook-query": cleanupFalsy({
			_attributes: getDAVAttribute(["urn:ietf:params:xml:ns:carddav", "DAV:"]),
			[`d:prop`]: props,
			filter: filters ?? { "prop-filter": { _attributes: { name: "FN" } } }
		}) },
		defaultNamespace: "card",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const addressBookMultiGet = async (params) => {
	const { url, props, objectUrls, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "addressbook-multiget": cleanupFalsy({
			_attributes: getDAVAttribute(["DAV:", "urn:ietf:params:xml:ns:carddav"]),
			[`d:prop`]: props,
			[`d:href`]: objectUrls
		}) },
		defaultNamespace: "card",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const fetchAddressBooks = async (params) => {
	const { account, headers, props: customProps, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params ?? {};
	const requiredFields = ["homeUrl", "rootUrl"];
	if (!account || !hasFields(account, requiredFields)) {
		if (!account) throw new Error("no account for fetchAddressBooks");
		throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchAddressBooks`);
	}
	const res = await propfind({
		url: account.homeUrl,
		props: {
			...customProps ?? {
				[`d:displayname`]: {},
				[`cs:getctag`]: {},
				[`d:resourcetype`]: {},
				[`d:sync-token`]: {}
			},
			[`d:resourcetype`]: {}
		},
		depth: "1",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	assertDAVDiscovery(res, "Address book discovery failed");
	return Promise.all(res.filter((r) => Object.keys(r.props?.resourcetype ?? {}).includes("addressbook")).map((rs) => {
		const displayName = getDAVText(rs.props?.displayname) ?? "";
		debug$4(`Found address book named ${displayName},
             props: ${JSON.stringify(rs.props)}`);
		return {
			url: new URL(rs.href ?? "", ensureTrailingSlash(account.homeUrl ?? "")).href,
			ctag: getDAVText(rs.props?.getctag),
			displayName,
			resourcetype: Object.keys(rs.props?.resourcetype ?? {}).filter((key) => !key.startsWith("_")),
			syncToken: getDAVText(rs.props?.syncToken)
		};
	}).map(async (addr) => ({
		...addr,
		reports: await supportedReportSet({
			collection: addr,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		})
	})));
};
const fetchVCards = async (params) => {
	const { addressBook, headers, objectUrls, headersToExclude, urlFilter = (url) => Boolean(url), useMultiGet = true, fetchOptions = {}, fetch: fetchOverride } = params;
	debug$4(`Fetching vcards from ${addressBook?.url}`);
	const requiredFields = ["url"];
	if (!addressBook || !hasFields(addressBook, requiredFields)) {
		if (!addressBook) throw new Error("cannot fetchVCards for undefined addressBook");
		throw new Error(`addressBook must have ${findMissingFieldNames(addressBook, requiredFields)} before fetchVCards`);
	}
	const collectionUrlKey = getDAVUrlKey(addressBook.url, addressBook.url);
	const collectionBaseUrl = ensureTrailingSlash(addressBook.url);
	let initialResponses = [];
	if (!objectUrls) {
		if (useMultiGet) {
			initialResponses = await propfind({
				url: addressBook.url,
				props: {
					[`d:getetag`]: {},
					[`d:resourcetype`]: {}
				},
				depth: "1",
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			});
			assertDAVMultistatus(initialResponses, "VCard fetch failed");
		} else initialResponses = await addressBookQuery({
			url: addressBook.url,
			props: {
				[`d:getetag`]: {},
				[`card:address-data`]: {}
			},
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
	}
	const filteredInitialResponses = objectUrls ? [] : initialResponses.flatMap((res) => {
		if (typeof res.href !== "string" || res.href.trim().length === 0) return [];
		if (hasOwn(res.props?.resourcetype ?? {}, "collection")) return [];
		const fullUrl = new URL(res.href, collectionBaseUrl).href;
		if (getDAVUrlKey(fullUrl, addressBook.url) === collectionUrlKey) return [];
		return urlFilter(fullUrl) ? [{
			res,
			fullUrl
		}] : [];
	});
	const vcardUrls = (objectUrls ? objectUrls.filter((url) => typeof url === "string" && url.trim().length > 0).map((url) => new URL(url, collectionBaseUrl).href).filter((url) => getDAVUrlKey(url, addressBook.url) !== collectionUrlKey).filter(urlFilter) : filteredInitialResponses.map(({ fullUrl }) => fullUrl)).map((url) => {
		const parsedUrl = new URL(url);
		return `${parsedUrl.pathname}${parsedUrl.search}`;
	});
	const targetUrls = new Set(vcardUrls.map((url) => getDAVUrlKey(url, addressBook.url)));
	let vCardResults = [];
	if (vcardUrls.length > 0) {
		if (!useMultiGet && !objectUrls) vCardResults = filteredInitialResponses.map(({ res }) => res);
		else if (useMultiGet) vCardResults = await addressBookMultiGet({
			url: addressBook.url,
			props: {
				[`d:getetag`]: {},
				[`card:address-data`]: {}
			},
			objectUrls: vcardUrls,
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
		else {
			vCardResults = await addressBookQuery({
				url: addressBook.url,
				props: {
					[`d:getetag`]: {},
					[`card:address-data`]: {}
				},
				depth: "1",
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			});
			vCardResults = vCardResults.filter((res) => !!res.href && targetUrls.has(getDAVUrlKey(res.href, addressBook.url)));
		}
	}
	assertDAVObjectResponses(vCardResults, "addressData", vcardUrls, addressBook.url, "VCard fetch failed");
	return vCardResults.map((res) => ({
		url: new URL(res.href ?? "", ensureTrailingSlash(addressBook.url)).href,
		etag: getDAVText(res.props?.getetag),
		data: res.props?.addressData?._cdata ?? res.props?.addressData
	}));
};
const createVCard = async (params) => {
	const { addressBook, vCardString, filename, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return createObject({
		url: getObjectUrl(addressBook.url, filename),
		data: vCardString,
		headers: excludeHeaders({
			"content-type": "text/vcard; charset=utf-8",
			"If-None-Match": "*",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const updateVCard = async (params) => {
	const { vCard, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return updateObject({
		url: vCard.url,
		data: vCard.data,
		etag: vCard.etag,
		headers: excludeHeaders({
			"content-type": "text/vcard; charset=utf-8",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const deleteVCard = async (params) => {
	const { vCard, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return deleteObject({
		url: vCard.url,
		etag: vCard.etag,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
//#endregion
//#region src/calendar.ts
var calendar_exports = /* @__PURE__ */ __exportAll({
	calendarMultiGet: () => calendarMultiGet,
	calendarQuery: () => calendarQuery,
	createCalendarObject: () => createCalendarObject,
	deleteCalendarObject: () => deleteCalendarObject,
	fetchCalendarObjects: () => fetchCalendarObjects,
	fetchCalendarUserAddresses: () => fetchCalendarUserAddresses,
	fetchCalendars: () => fetchCalendars,
	freeBusyQuery: () => freeBusyQuery,
	makeCalendar: () => makeCalendar,
	syncCalendars: () => syncCalendars,
	syncCalendarsDetailed: () => syncCalendarsDetailed,
	updateCalendarObject: () => updateCalendarObject
});
const debug$3 = (0, import_browser.default)("tsdav:calendar");
const ISO_8601 = /^\d{4}(-\d\d(-\d\d(T\d\d:\d\d(:\d\d)?(\.\d+)?(([+-]\d\d:\d\d)|Z)?)?)?)?$/i;
const ISO_8601_FULL = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(([+-]\d\d:\d\d)|Z)?$/i;
/**
* Validate a time-range input: both endpoints must be ISO-8601 shaped AND
* parse to a real Date (so values like `0000-13-99` get rejected).
*/
const validateTimeRange = (timeRange) => {
	const { start, end } = timeRange;
	if (!(ISO_8601.test(start) && ISO_8601.test(end) || ISO_8601_FULL.test(start) && ISO_8601_FULL.test(end))) throw new Error("invalid timeRange format, not in ISO8601");
	if (Number.isNaN(new Date(start).getTime()) || Number.isNaN(new Date(end).getTime())) throw new Error("invalid timeRange: start or end is not a valid date");
	if (new Date(start).getTime() >= new Date(end).getTime()) throw new Error("invalid timeRange: start must be before end");
};
const extractComponentNames = (compSet) => {
	let names = [];
	if (Array.isArray(compSet)) names = compSet.map((sc) => sc?._attributes?.name);
	else if (compSet && typeof compSet === "object") names = [compSet._attributes?.name];
	return names.filter((n) => typeof n === "string" && n.length > 0);
};
const fetchCalendarUserAddresses = async (params) => {
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["principalUrl", "rootUrl"];
	if (!hasFields(account, requiredFields)) throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchUserAddresses`);
	debug$3(`Fetch user addresses from ${account.principalUrl}`);
	const responses = await propfind({
		url: account.principalUrl,
		props: { [`c:calendar-user-address-set`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const matched = findDepthZeroResponse(responses, account.principalUrl);
	if (!matched || !matched.ok || matched.raw != null && !matched.raw.multistatus) throw new Error("cannot find calendarUserAddresses");
	const rawHrefs = matched?.props?.calendarUserAddressSet?.href;
	let hrefArray = [];
	if (Array.isArray(rawHrefs)) hrefArray = rawHrefs;
	else if (rawHrefs) hrefArray = [rawHrefs];
	const addresses = hrefArray.map((h) => getDAVText(h)?.trim()).filter((h) => typeof h === "string" && h.length > 0);
	debug$3(`Fetched calendar user addresses ${addresses}`);
	return addresses;
};
const calendarQuery = async (params) => {
	const { url, props, filters, timezone, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "calendar-query": cleanupFalsy({
			_attributes: getDAVAttribute([
				"urn:ietf:params:xml:ns:caldav",
				"http://calendarserver.org/ns/",
				"http://apple.com/ns/ical/",
				"DAV:"
			]),
			[`d:prop`]: props,
			filter: filters,
			timezone
		}) },
		defaultNamespace: "c",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const calendarMultiGet = async (params) => {
	const { url, props, objectUrls, filters, timezone, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return collectionQuery({
		url,
		body: { "calendar-multiget": cleanupFalsy({
			_attributes: getDAVAttribute(["DAV:", "urn:ietf:params:xml:ns:caldav"]),
			[`d:prop`]: props,
			[`d:href`]: objectUrls,
			filter: filters,
			timezone
		}) },
		defaultNamespace: "c",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const makeCalendar = async (params) => {
	const { url, props, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return davRequest({
		url,
		init: {
			method: "MKCALENDAR",
			headers: excludeHeaders(cleanupFalsy({
				depth,
				...headers
			}), headersToExclude),
			namespace: "d",
			body: { [`c:mkcalendar`]: {
				_attributes: getDAVAttribute([
					"DAV:",
					"urn:ietf:params:xml:ns:caldav",
					"http://apple.com/ns/ical/"
				]),
				set: { prop: props }
			} }
		},
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const fetchCalendars = async (params) => {
	const { headers, account, props: customProps, projectedProps, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params ?? {};
	const requiredFields = ["homeUrl", "rootUrl"];
	if (!account || !hasFields(account, requiredFields)) {
		if (!account) throw new Error("no account for fetchCalendars");
		throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchCalendars`);
	}
	const res = await propfind({
		url: account.homeUrl,
		props: {
			...customProps ?? {
				[`c:calendar-description`]: {},
				[`c:calendar-timezone`]: {},
				[`d:displayname`]: {},
				[`ca:calendar-color`]: {},
				[`cs:getctag`]: {},
				[`d:resourcetype`]: {},
				[`c:supported-calendar-component-set`]: {},
				[`d:sync-token`]: {}
			},
			[`d:resourcetype`]: {},
			[`c:supported-calendar-component-set`]: {}
		},
		depth: "1",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	assertDAVDiscovery(res, "Calendar discovery failed");
	return Promise.all(res.filter((r) => Object.keys(r.props?.resourcetype ?? {}).includes("calendar")).filter((rc) => {
		const components = extractComponentNames(rc.props?.supportedCalendarComponentSet?.comp);
		return components.length === 0 || components.some((c) => Object.values(ICALObjects).includes(c));
	}).map((rs) => {
		const compSet = rs.props?.supportedCalendarComponentSet?.comp;
		const projectedEntries = Object.entries(rs.props ?? {}).filter(([key]) => projectedProps?.[key]);
		return {
			description: getDAVText(rs.props?.calendarDescription) ?? "",
			timezone: getDAVText(rs.props?.calendarTimezone) ?? "",
			url: new URL(rs.href ?? "", ensureTrailingSlash(account.homeUrl ?? "")).href,
			ctag: getDAVText(rs.props?.getctag),
			calendarColor: getDAVText(rs.props?.calendarColor),
			displayName: getDAVText(rs.props?.displayname),
			components: extractComponentNames(compSet),
			resourcetype: Object.keys(rs.props?.resourcetype ?? {}).filter((key) => !key.startsWith("_")),
			syncToken: getDAVText(rs.props?.syncToken),
			...projectedProps && projectedEntries.length > 0 ? { projectedProps: Object.fromEntries(projectedEntries) } : {}
		};
	}).map(async (cal) => ({
		...cal,
		reports: await supportedReportSet({
			collection: cal,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		})
	})));
};
const fetchCalendarObjects = async (params) => {
	const { calendar, objectUrls, filters: customFilters, timeRange, headers, expand, urlFilter = (url) => Boolean(url?.includes(".ics")), useMultiGet = true, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	if (expand && !timeRange) throw new Error("timeRange is required when expand is true");
	if (timeRange) validateTimeRange(timeRange);
	debug$3(`Fetching calendar objects from ${calendar?.url}`);
	const requiredFields = ["url"];
	if (!calendar || !hasFields(calendar, requiredFields)) {
		if (!calendar) throw new Error("cannot fetchCalendarObjects for undefined calendar");
		throw new Error(`calendar must have ${findMissingFieldNames(calendar, requiredFields)} before fetchCalendarObjects`);
	}
	const filters = customFilters ?? [{ "comp-filter": {
		_attributes: { name: "VCALENDAR" },
		"comp-filter": {
			_attributes: { name: "VEVENT" },
			...timeRange ? { "time-range": { _attributes: {
				start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`,
				end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`
			} } } : {}
		}
	} }];
	const calendarUrlKey = getDAVUrlKey(calendar.url, calendar.url);
	const calendarBaseUrl = ensureTrailingSlash(calendar.url);
	const expandProps = expand && timeRange ? { [`c:expand`]: { _attributes: {
		start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`,
		end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`
	} } } : {};
	let initialResponses = [];
	if (!objectUrls) initialResponses = await calendarQuery({
		url: calendar.url,
		props: {
			[`d:getetag`]: {},
			...expand && timeRange || !useMultiGet ? { [`c:calendar-data`]: expandProps } : {}
		},
		filters,
		depth: "1",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const filteredInitialResponses = objectUrls ? [] : initialResponses.flatMap((res) => {
		if (typeof res.href !== "string" || res.href.trim().length === 0) return [];
		if (hasOwn(res.props?.resourcetype ?? {}, "collection")) return [];
		const fullUrl = new URL(res.href, calendarBaseUrl).href;
		if (getDAVUrlKey(fullUrl, calendar.url) === calendarUrlKey) return [];
		return urlFilter(fullUrl) ? [{
			res,
			fullUrl
		}] : [];
	});
	const calendarObjectUrls = (objectUrls ? objectUrls.filter((url) => typeof url === "string" && url.trim().length > 0).map((url) => new URL(url, calendarBaseUrl).href).filter((url) => getDAVUrlKey(url, calendar.url) !== calendarUrlKey).filter(urlFilter) : filteredInitialResponses.map(({ fullUrl }) => fullUrl)).map((url) => {
		const parsedUrl = new URL(url);
		return `${parsedUrl.pathname}${parsedUrl.search}`;
	});
	const targetUrls = new Set(calendarObjectUrls.map((url) => getDAVUrlKey(url, calendar.url)));
	let calendarObjectResults = [];
	if (calendarObjectUrls.length > 0) {
		if ((expand || !useMultiGet) && !objectUrls) calendarObjectResults = filteredInitialResponses.map(({ res }) => res);
		else if (!useMultiGet) {
			calendarObjectResults = await calendarQuery({
				url: calendar.url,
				props: {
					[`d:getetag`]: {},
					[`c:calendar-data`]: expandProps
				},
				filters,
				depth: "1",
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			});
			calendarObjectResults = calendarObjectResults.filter((res) => {
				if (typeof res.href !== "string" || res.href.trim().length === 0) return false;
				const fullUrl = new URL(res.href, calendarBaseUrl).href;
				return targetUrls.has(getDAVUrlKey(fullUrl, calendar.url));
			});
		} else calendarObjectResults = await calendarMultiGet({
			url: calendar.url,
			props: {
				[`d:getetag`]: {},
				[`c:calendar-data`]: expandProps
			},
			objectUrls: calendarObjectUrls,
			depth: "1",
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			fetchOptions,
			fetch: fetchOverride
		});
	}
	assertDAVObjectResponses(calendarObjectResults, "calendarData", calendarObjectUrls, calendar.url, "Calendar object fetch failed");
	return calendarObjectResults.map((res) => ({
		url: new URL(res.href ?? "", ensureTrailingSlash(calendar.url)).href,
		etag: getDAVText(res.props?.getetag),
		data: res.props?.calendarData?._cdata ?? res.props?.calendarData
	}));
};
const createCalendarObject = async (params) => {
	const { calendar, iCalString, filename, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return createObject({
		url: getObjectUrl(calendar.url, filename),
		data: iCalString,
		headers: excludeHeaders({
			"content-type": "text/calendar; charset=utf-8",
			"If-None-Match": "*",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const updateCalendarObject = async (params) => {
	const { calendarObject, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return updateObject({
		url: calendarObject.url,
		data: calendarObject.data,
		etag: calendarObject.etag,
		headers: excludeHeaders({
			"content-type": "text/calendar; charset=utf-8",
			...headers
		}, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
const deleteCalendarObject = async (params) => {
	const { calendarObject, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	return deleteObject({
		url: calendarObject.url,
		etag: calendarObject.etag,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
};
/**
* Sync remote calendars to local
*/
const syncCalendars = async (params) => {
	const { oldCalendars, account, detailedResult, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	if (!account) throw new Error("Must have account before syncCalendars");
	const localCalendars = oldCalendars ?? account.calendars ?? [];
	const remoteCalendars = await fetchCalendars({
		account,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const baseUrl = account.rootUrl ?? account.homeUrl ?? account.serverUrl;
	const localByUrl = new Map(localCalendars.map((cal) => [getDAVUrlKey(cal.url, baseUrl), cal]));
	const remoteByUrl = new Map(remoteCalendars.map((cal) => [getDAVUrlKey(cal.url, baseUrl), cal]));
	const created = remoteCalendars.filter((cal) => !localByUrl.has(getDAVUrlKey(cal.url, baseUrl)));
	const updated = [];
	const unchanged = [];
	const deleted = [];
	for (const local of localCalendars) {
		const remote = remoteByUrl.get(getDAVUrlKey(local.url, baseUrl));
		if (!remote) deleted.push(local);
		else if (!remote.syncToken && !remote.ctag || remote.syncToken && remote.syncToken !== local.syncToken || remote.ctag && remote.ctag !== local.ctag) updated.push({
			local,
			remote
		});
		else unchanged.push(local);
	}
	debug$3(`updated calendars: ${updated.map(({ remote }) => remote.displayName)}`);
	const updatedWithObjects = await Promise.all(updated.map(async ({ local, remote }) => {
		const fetchObjects = async (fetchParams) => {
			if (!fetchParams) return [];
			const { collection, ...requestParams } = fetchParams;
			return fetchCalendarObjects({
				...requestParams,
				calendar: collection,
				filters: { "comp-filter": { _attributes: { name: "VCALENDAR" } } },
				urlFilter: (url) => getDAVUrlKey(url, collection.url) !== getDAVUrlKey(collection.url, collection.url)
			});
		};
		const usesWebdavSync = Boolean(remote.reports?.includes("syncCollection"));
		const collection = {
			...remote,
			ctag: !usesWebdavSync && remote.syncToken && remote.syncToken !== local.syncToken && remote.ctag === local.ctag ? void 0 : local.ctag,
			syncToken: local.syncToken,
			objects: local.objects,
			objectMultiGet: calendarMultiGet,
			fetchObjects
		};
		const { objectMultiGet: _objectMultiGet, fetchObjects: _fetchObjects, ...synced } = await smartCollectionSync({
			collection,
			detailedResult: false,
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			account,
			fetchOptions,
			fetch: fetchOverride
		});
		return {
			...synced,
			ctag: usesWebdavSync ? remote.ctag ?? synced.ctag : synced.ctag ?? remote.ctag,
			syncToken: usesWebdavSync ? synced.syncToken : remote.syncToken ?? synced.syncToken
		};
	}));
	return detailedResult ? {
		created,
		updated: updatedWithObjects,
		deleted
	} : [
		...unchanged,
		...created,
		...updatedWithObjects
	];
};
const syncCalendarsDetailed = async (params) => syncCalendars({
	...params,
	detailedResult: true
});
const freeBusyQuery = async (params) => {
	const { url, timeRange, depth, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	if (!timeRange) throw new Error("timeRange is required");
	validateTimeRange(timeRange);
	const response = (await collectionQuery({
		url,
		body: { "free-busy-query": cleanupFalsy({
			_attributes: getDAVAttribute(["urn:ietf:params:xml:ns:caldav"]),
			[`c:time-range`]: { _attributes: {
				start: `${new Date(timeRange.start).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`,
				end: `${new Date(timeRange.end).toISOString().slice(0, 19).replace(/[-:.]/g, "")}Z`
			} }
		}) },
		defaultNamespace: "c",
		depth,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	}))[0];
	if (!response) throw new Error("freeBusyQuery returned no response");
	return response;
};
//#endregion
//#region src/util/md5.ts
/**
* MD5 message digest (RFC 1321), returning a lowercase hex string.
*
* HTTP Digest authentication still defaults to MD5, but WebCrypto does not
* implement it. This small implementation keeps Digest auth portable across
* Node.js, browsers, Bun, Deno and Workers without adding a dependency.
* It is only used for the Digest handshake, never for anything that needs
* collision resistance.
*/
const SHIFTS = [
	[
		7,
		12,
		17,
		22
	],
	[
		5,
		9,
		14,
		20
	],
	[
		4,
		11,
		16,
		23
	],
	[
		6,
		10,
		15,
		21
	]
];
const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32));
const toHex$1 = (word) => {
	let hex = "";
	for (let i = 0; i < 4; i += 1) hex += (word >>> i * 8 & 255).toString(16).padStart(2, "0");
	return hex;
};
const md5 = (input) => {
	const bytes = new TextEncoder().encode(input);
	const paddedLength = (bytes.length + 8 >>> 6) + 1 << 6;
	const buffer = new Uint8Array(paddedLength);
	buffer.set(bytes);
	buffer[bytes.length] = 128;
	const view = new DataView(buffer.buffer);
	const bitLength = bytes.length * 8;
	view.setUint32(paddedLength - 8, bitLength >>> 0, true);
	view.setUint32(paddedLength - 4, Math.floor(bitLength / 2 ** 32), true);
	let a0 = 1732584193;
	let b0 = 4023233417;
	let c0 = 2562383102;
	let d0 = 271733878;
	for (let offset = 0; offset < paddedLength; offset += 64) {
		let a = a0;
		let b = b0;
		let c = c0;
		let d = d0;
		for (let i = 0; i < 64; i += 1) {
			let f;
			let g;
			if (i < 16) {
				f = b & c | ~b & d;
				g = i;
			} else if (i < 32) {
				f = d & b | ~d & c;
				g = (5 * i + 1) % 16;
			} else if (i < 48) {
				f = b ^ c ^ d;
				g = (3 * i + 5) % 16;
			} else {
				f = c ^ (b | ~d);
				g = 7 * i % 16;
			}
			const sum = a + f + K[i] + view.getUint32(offset + g * 4, true) | 0;
			const shift = SHIFTS[i >>> 4][i % 4];
			a = d;
			d = c;
			c = b;
			b = b + (sum << shift | sum >>> 32 - shift) | 0;
		}
		a0 = a0 + a | 0;
		b0 = b0 + b | 0;
		c0 = c0 + c | 0;
		d0 = d0 + d | 0;
	}
	return toHex$1(a0) + toHex$1(b0) + toHex$1(c0) + toHex$1(d0);
};
//#endregion
//#region src/util/digestAuth.ts
const debug$2 = (0, import_browser.default)("tsdav:digestAuth");
const TOKEN = /[!#$%&'*+.^_`|~0-9A-Za-z-]+/y;
/**
* Parse a `WWW-Authenticate` header value into its challenges. `fetch` joins
* repeated headers with ", ", so one value can hold several challenges.
*/
const parseAuthenticateHeader = (value) => {
	const challenges = [];
	let current;
	let pos = 0;
	const skip = (chars) => {
		while (pos < value.length && chars.test(value[pos])) pos += 1;
	};
	while (pos < value.length) {
		skip(/[\s,]/);
		TOKEN.lastIndex = pos;
		const token = TOKEN.exec(value)?.[0];
		if (!token) {
			pos += 1;
			continue;
		}
		pos += token.length;
		skip(/\s/);
		if (value[pos] !== "=") {
			current = {
				scheme: token.toLowerCase(),
				params: {}
			};
			challenges.push(current);
			continue;
		}
		pos += 1;
		skip(/\s/);
		let paramValue = "";
		if (value[pos] === "\"") {
			pos += 1;
			while (pos < value.length && value[pos] !== "\"") {
				if (value[pos] === "\\") pos += 1;
				paramValue += value[pos] ?? "";
				pos += 1;
			}
			pos += 1;
		} else while (pos < value.length && !/[\s,]/.test(value[pos])) {
			paramValue += value[pos];
			pos += 1;
		}
		if (current) current.params[token.toLowerCase()] = paramValue;
	}
	return challenges;
};
const SUPPORTED_ALGORITHMS = [
	"SHA-256",
	"SHA-256-SESS",
	"MD5",
	"MD5-SESS"
];
const toDigestChallenge = (params) => {
	const algorithm = (params.algorithm ?? "MD5").toUpperCase();
	if (params.realm == null || !params.nonce || !SUPPORTED_ALGORITHMS.includes(algorithm)) return;
	const qopOptions = params.qop?.split(",").map((qop) => qop.trim().toLowerCase());
	if (qopOptions && !qopOptions.includes("auth")) return;
	if (!qopOptions && algorithm.endsWith("-SESS")) return;
	return {
		realm: params.realm,
		nonce: params.nonce,
		opaque: params.opaque,
		domain: params.domain,
		qop: qopOptions ? "auth" : void 0,
		algorithm,
		stale: params.stale?.toLowerCase() === "true"
	};
};
/**
* Pick the strongest supported Digest challenge from a `WWW-Authenticate`
* value. Returns undefined when there is none, or when `unlessBasic` is set
* and the server also accepts Basic.
*/
const selectDigestChallenge = (header, { unlessBasic = false, allowSHA256 = true } = {}) => {
	const challenges = parseAuthenticateHeader(header ?? "");
	if (unlessBasic && challenges.some(({ scheme }) => scheme === "basic")) return;
	return challenges.filter(({ scheme }) => scheme === "digest").map(({ params }) => toDigestChallenge(params)).filter((challenge) => challenge != null).filter((challenge) => allowSHA256 || !challenge.algorithm.startsWith("SHA")).sort((a, b) => SUPPORTED_ALGORITHMS.indexOf(a.algorithm) - SUPPORTED_ALGORITHMS.indexOf(b.algorithm))[0];
};
const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
/**
* Thrown when a server has to be answered with Digest but the runtime has no
* WebCrypto. It is a property of the runtime, not of the URL that was asked,
* so callers that fall back to another URL on a failed request must rethrow it.
*/
var DigestUnsupportedError = class extends Error {
	constructor() {
		super("tsdav: Digest authentication requires the WebCrypto API (globalThis.crypto), available in Node.js >= 19, browsers, Bun and Deno. On Node.js 18, assign webcrypto from node:crypto to globalThis.crypto.");
		this.name = "DigestUnsupportedError";
	}
};
const getCrypto = (algorithm) => {
	const { crypto } = globalThis;
	if (!crypto?.getRandomValues || algorithm?.startsWith("SHA") && !crypto.subtle) throw new DigestUnsupportedError();
	return crypto;
};
const hash = async (algorithm, data) => algorithm.startsWith("MD5") ? md5(data) : toHex(new Uint8Array(await getCrypto(algorithm).subtle.digest("SHA-256", new TextEncoder().encode(data))));
const quote = (value) => `"${value.replace(/["\\]/g, "\\$&")}"`;
const usernameField = (username) => /^[\x20-\x7e]*$/.test(username) ? `username=${quote(username)}` : `username*=UTF-8''${encodeURIComponent(username).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)}`;
/**
* Compute the `Authorization` header value for one request (RFC 7616 §3.4;
* RFC 2069 form when the challenge carries no qop).
*/
const buildDigestAuthorization = async (params) => {
	const { challenge, username, password, method, uri, cnonce } = params;
	const { realm, nonce, qop, algorithm } = challenge;
	const nc = params.nc.toString(16).padStart(8, "0");
	let ha1 = await hash(algorithm, `${username}:${realm}:${password}`);
	if (algorithm.endsWith("-SESS")) ha1 = await hash(algorithm, `${ha1}:${nonce}:${cnonce}`);
	const ha2 = await hash(algorithm, `${method}:${uri}`);
	const response = await hash(algorithm, qop ? `${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}` : `${ha1}:${nonce}:${ha2}`);
	return `Digest ${[
		usernameField(username),
		`realm=${quote(realm)}`,
		`uri=${quote(uri)}`,
		`algorithm=${algorithm.replace("-SESS", "-sess")}`,
		`nonce=${quote(nonce)}`,
		...qop ? [
			`nc=${nc}`,
			`cnonce=${quote(cnonce)}`,
			`qop=${qop}`
		] : [],
		`response=${quote(response)}`,
		...challenge.opaque != null ? [`opaque=${quote(challenge.opaque)}`] : []
	].join(", ")}`;
};
const createCnonce = () => toHex(getCrypto().getRandomValues(/* @__PURE__ */ new Uint8Array(16)));
const toURL = (input) => {
	if (input instanceof URL) return input;
	if (typeof input !== "string") return void 0;
	try {
		return new URL(input);
	} catch {
		return;
	}
};
const isReplayable = (body) => body == null || typeof body !== "object" || !(typeof body.getReader === "function" || Symbol.asyncIterator in body);
const MAX_REDIRECTS = 20;
const REDIRECT_STATUSES = [
	301,
	302,
	303,
	307,
	308
];
const BODY_HEADERS = [
	"content-encoding",
	"content-language",
	"content-location",
	"content-type"
];
/**
* The request fetch makes for the next hop of a redirect: a 303 (and a 301 or
* 302 after POST) turns into a GET without body and body headers, every other
* redirect keeps method and body.
*/
const redirectInit = (status, init) => {
	const method = (init.method ?? "GET").toUpperCase();
	if (status === 303 && method !== "GET" && method !== "HEAD" || (status === 301 || status === 302) && method === "POST") {
		const headers = new Headers(init.headers);
		for (const name of BODY_HEADERS) headers.delete(name);
		return {
			...init,
			method: "GET",
			body: void 0,
			headers
		};
	}
	return init;
};
const withoutAuthorization = (init) => {
	const headers = new Headers(init.headers);
	headers.delete("authorization");
	return {
		...init,
		headers
	};
};
const protectionScopes = (challenge, url) => {
	if (!challenge.domain?.trim()) return [`${url.origin}/`];
	return challenge.domain.trim().split(/\s+/).flatMap((scope) => {
		try {
			if (!scope.startsWith("/") && !/^[a-z][a-z\d+.-]*:/i.test(scope)) return [];
			const target = new URL(scope, `${url.origin}/`);
			target.hash = "";
			return target.origin === url.origin ? [target.href] : [];
		} catch {
			return [];
		}
	});
};
const matchesScope = (url, scope) => {
	const scopeUrl = new URL(scope);
	if (url.origin !== scopeUrl.origin) return false;
	const scopePath = scopeUrl.pathname;
	if (scopeUrl.search) return url.pathname === scopePath && url.search === scopeUrl.search;
	if (scopePath === "/") return true;
	if (scopePath.endsWith("/")) return url.pathname.startsWith(scopePath);
	return url.pathname === scopePath || url.pathname.startsWith(`${scopePath}/`);
};
const createDigestAuthState = (active = true) => ({
	active,
	challenges: /* @__PURE__ */ new Map()
});
/**
* Wrap `fetch` with Digest authentication.
*
* - Once a challenge is known for an origin, requests carry a fresh
*   `Authorization` header up front (incrementing `nc`).
* - A 401 with a Digest challenge is answered by exactly one retry; this also
*   covers an expired (`stale=true`) nonce. A 401 on that retry is returned to
*   the caller as a credentials error.
* - With an inactive `state` (Basic auth), the wrapper passes requests through
*   and only switches to Digest when a 401 offers Digest and no Basic. It never
*   falls back from Digest to Basic.
* - While Digest is active, redirects are followed by the wrapper, because the
*   `Authorization` header is bound to the request URI. Credentials are only
*   sent to the origin of the original request. A caller's `redirect: 'manual'`
*   or `'error'` is passed through to `fetch` unchanged.
*
* Requests that start in parallel before a challenge is known each get their
* own 401 first; a client's login caches the challenge before that happens.
*/
const createDigestFetch = (params) => {
	const { credentials, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const state = params.state ?? createDigestAuthState();
	const findSession = (url) => {
		const sessions = state.challenges.get(url.origin);
		if (!sessions) return void 0;
		let best;
		let bestLength = -1;
		for (const session of sessions) for (const scope of session.scopes) if (matchesScope(url, scope) && scope.length > bestLength) {
			best = session;
			bestLength = scope.length;
		}
		return best;
	};
	const authorize = async (init, url, method, uri, explicitSession) => {
		const entry = explicitSession ?? findSession(url);
		if (!entry) return withoutAuthorization(init);
		entry.nc += 1;
		const { challenge, nc } = entry;
		const authorization = await buildDigestAuthorization({
			challenge,
			username: credentials.username ?? "",
			password: credentials.password ?? "",
			method,
			uri,
			nc,
			cnonce: challenge.algorithm.endsWith("-SESS") ? entry.cnonce : createCnonce()
		});
		const headers = new Headers(init.headers);
		headers.set("authorization", authorization);
		return {
			...init,
			headers
		};
	};
	const acceptChallenge = (response, url) => {
		const header = response.headers.get("www-authenticate");
		const options = { unlessBasic: !state.active };
		const challenge = !globalThis.crypto?.subtle && selectDigestChallenge(header, {
			...options,
			allowSHA256: false
		}) || selectDigestChallenge(header, options);
		if (!challenge) return;
		try {
			getCrypto(challenge.algorithm);
		} catch (err) {
			if (!state.active && err instanceof DigestUnsupportedError) return void 0;
			throw err;
		}
		if (!state.active) {
			debug$2("Server only offers Digest authentication, switching from Basic");
			state.active = true;
		}
		debug$2(`Digest challenge received for ${url.origin}${challenge.stale ? " (stale nonce)" : ""}`);
		const sessions = state.challenges.get(url.origin) ?? [];
		const scopes = protectionScopes(challenge, url);
		const known = sessions.find((session) => session.challenge.realm === challenge.realm && session.challenge.algorithm === challenge.algorithm && session.challenge.nonce === challenge.nonce);
		const nextSession = known ? Object.assign(known, {
			challenge,
			scopes
		}) : {
			challenge,
			scopes,
			nc: 0,
			cnonce: createCnonce()
		};
		state.challenges.set(url.origin, [nextSession, ...sessions.filter((session) => session !== nextSession && session.challenge.realm !== challenge.realm)]);
		return nextSession;
	};
	const request = async (input, init, url, retry, explicitSession) => {
		const method = (init.method ?? "GET").toUpperCase();
		const uri = `${url.pathname}${url.search}`;
		const response = await requestFetch(input, await authorize(init, url, method, uri, explicitSession));
		if (response.status !== 401 || !retry || !isReplayable(init.body)) return response;
		const challengedSession = acceptChallenge(response, url);
		if (!challengedSession) return response;
		await response.body?.cancel().catch(() => void 0);
		return requestFetch(input, await authorize(init, url, method, uri, challengedSession));
	};
	return async (input, init = {}) => {
		const url = toURL(input);
		if (!url) return requestFetch(input, init);
		if (state.active) init = {
			...init,
			credentials: init.credentials ?? "omit"
		};
		let challengedSession;
		if (!state.active) {
			const response = await requestFetch(input, init);
			const responseUrl = toURL(response.url ?? "") ?? url;
			if (response.status !== 401 || !isReplayable(init.body) || responseUrl.origin !== url.origin) return response;
			challengedSession = acceptChallenge(response, responseUrl);
			if (!challengedSession) return response;
			await response.body?.cancel().catch(() => void 0);
			init = {
				...init,
				credentials: init.credentials ?? "omit"
			};
			const finalUrl = responseUrl;
			if (finalUrl.href !== url.href) {
				const method = (init.method ?? "GET").toUpperCase();
				if (method !== "GET" && method !== "HEAD") throw new TypeError("tsdav: Digest negotiation after an automatic redirect requires the final DAV URL. Set serverUrl and collection URLs to their canonical locations.");
				return request(finalUrl.href, {
					...init,
					redirect: "error"
				}, finalUrl, false, challengedSession);
			}
		}
		if ((init.redirect ?? "follow") !== "follow" || !isReplayable(init.body)) return request(input, init, url, !challengedSession, challengedSession);
		let target = input;
		let targetUrl = url;
		let targetInit = {
			...init,
			redirect: "manual"
		};
		let leftOrigin = false;
		for (let redirects = 0;; redirects += 1) {
			const response = leftOrigin ? await requestFetch(target, targetInit) : await request(target, targetInit, targetUrl, !challengedSession, challengedSession);
			challengedSession = void 0;
			if (response.type === "opaqueredirect") {
				const method = (targetInit.method ?? "GET").toUpperCase();
				if (method !== "GET" && method !== "HEAD") throw new TypeError("tsdav: Digest authentication cannot safely follow an opaque browser redirect for this method. Use the final DAV URL, including its trailing slash.");
				const resolved = await requestFetch(target, {
					...withoutAuthorization(targetInit),
					redirect: "follow"
				});
				const finalUrl = toURL(resolved.url);
				if (!finalUrl || finalUrl.origin !== url.origin || leftOrigin || resolved.status !== 401) return resolved;
				const resolvedSession = acceptChallenge(resolved, finalUrl);
				if (!resolvedSession) return resolved;
				await resolved.body?.cancel().catch(() => void 0);
				return request(finalUrl.href, {
					...targetInit,
					redirect: "error"
				}, finalUrl, false, resolvedSession);
			}
			const location = response.headers.get("location");
			if (!REDIRECT_STATUSES.includes(response.status) || !location) return response;
			if (redirects === MAX_REDIRECTS) throw new TypeError("tsdav: too many redirects");
			await response.body?.cancel().catch(() => void 0);
			targetUrl = new URL(location, targetUrl);
			target = targetUrl.href;
			targetInit = redirectInit(response.status, targetInit);
			if (targetUrl.origin !== url.origin) {
				leftOrigin = true;
				targetInit = withoutAuthorization(targetInit);
			}
		}
	};
};
//#endregion
//#region src/account.ts
var account_exports = /* @__PURE__ */ __exportAll({
	createAccount: () => createAccount,
	fetchHomeUrl: () => fetchHomeUrl,
	fetchPrincipalUrl: () => fetchPrincipalUrl,
	serviceDiscovery: () => serviceDiscovery
});
const debug$1 = (0, import_browser.default)("tsdav:account");
const getCandidateRootUrls = (serverUrl, discoveredRootUrl) => {
	const candidates = [
		discoveredRootUrl,
		serverUrl,
		new URL("/", serverUrl).href
	];
	return candidates.filter((url, index) => candidates.indexOf(url) === index);
};
const serviceDiscovery = async (params) => {
	debug$1("Service discovery...");
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requestFetch = fetchOverride ?? fetch;
	const endpoint = new URL(account.serverUrl);
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions;
	const uri = new URL(`/.well-known/${account.accountType}`, endpoint);
	uri.protocol = endpoint.protocol ?? "http";
	const extractRedirect = (response) => {
		if (response.status >= 300 && response.status < 400) {
			const location = response.headers.get("Location");
			if (typeof location === "string" && location.length) {
				debug$1(`Service discovery redirected to ${location}`);
				return new URL(location, uri).href;
			}
		}
	};
	try {
		const redirectUrl = extractRedirect(await requestFetch(uri.href, {
			...fetchOptionsWithoutHeaders,
			method: "PROPFIND",
			headers: excludeHeaders(mergeHeaders({ "Content-Type": "text/xml;charset=UTF-8" }, headers, fetchHeaders), headersToExclude),
			body: `<?xml version="1.0" encoding="utf-8" ?>
<d:propfind xmlns:d="DAV:">
  <d:prop>
    <d:resourcetype/>
  </d:prop>
</d:propfind>`,
			redirect: "manual"
		}));
		if (redirectUrl) return redirectUrl;
	} catch (err) {
		if (err instanceof DigestUnsupportedError) throw err;
		debug$1(`Service discovery PROPFIND failed: ${err.stack}`);
	}
	try {
		const redirectUrl = extractRedirect(await requestFetch(uri.href, {
			...fetchOptionsWithoutHeaders,
			method: "GET",
			body: void 0,
			headers: excludeHeaders(mergeHeaders(headers, fetchHeaders), headersToExclude),
			redirect: "manual"
		}));
		if (redirectUrl) return redirectUrl;
	} catch (err) {
		if (err instanceof DigestUnsupportedError) throw err;
		debug$1(`Service discovery GET failed: ${err.stack}`);
	}
	return endpoint.href;
};
const extractHref = (raw) => {
	if (typeof raw === "string" && raw.trim().length > 0) return raw.trim();
	if (Array.isArray(raw)) {
		for (const item of raw) {
			const found = extractHref(item);
			if (found) return found;
		}
		return;
	}
	if (raw && typeof raw === "object") {
		if ("_cdata" in raw && typeof raw._cdata === "string") {
			const cdata = raw._cdata.trim();
			if (cdata.length > 0) return cdata;
		}
		if ("_text" in raw && typeof raw._text === "string") {
			const text = raw._text.trim();
			if (text.length > 0) return text;
		}
	}
};
const fetchPrincipalUrl = async (params) => {
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["rootUrl"];
	if (!hasFields(account, requiredFields)) throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchPrincipalUrl`);
	debug$1(`Fetching principal url from path ${account.rootUrl}`);
	const responses = await propfind({
		url: account.rootUrl,
		props: { [`d:current-user-principal`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const response = findDepthZeroResponse(responses, account.rootUrl);
	if (!response?.ok || response.raw != null && !response.raw.multistatus) {
		debug$1(`Fetch principal url failed: ${response?.statusText ?? "empty response"}`);
		if (response?.status === 401) throw new Error(`Invalid credentials: PROPFIND ${account.rootUrl} returned 401 Unauthorized`);
		throw new Error("cannot find principalUrl");
	}
	const principalHref = extractHref(response.props?.currentUserPrincipal?.href);
	if (!principalHref) {
		debug$1("Fetch principal url failed: missing current-user-principal href");
		throw new Error("cannot find principalUrl");
	}
	debug$1(`Fetched principal url ${principalHref}`);
	return new URL(principalHref, ensureTrailingSlash(account.rootUrl)).href;
};
const fetchHomeUrl = async (params) => {
	const { account, headers, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const requiredFields = ["principalUrl", "rootUrl"];
	if (!hasFields(account, requiredFields)) throw new Error(`account must have ${findMissingFieldNames(account, requiredFields)} before fetchHomeUrl`);
	debug$1(`Fetch home url from ${account.principalUrl}`);
	const responses = await propfind({
		url: account.principalUrl,
		props: account.accountType === "caldav" ? { [`c:calendar-home-set`]: {} } : { [`card:addressbook-home-set`]: {} },
		depth: "0",
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	const matched = findDepthZeroResponse(responses, account.principalUrl);
	if (!matched || !matched.ok || matched.raw != null && !matched.raw.multistatus) {
		debug$1(`Fetch home url failed with status ${matched?.statusText} and error ${JSON.stringify(responses.map((r) => r.error))}`);
		throw new Error("cannot find homeUrl");
	}
	const homeHref = extractHref(account.accountType === "caldav" ? matched.props?.calendarHomeSet?.href : matched.props?.addressbookHomeSet?.href);
	if (!homeHref) {
		debug$1(`Fetch home url failed: server did not return a ${account.accountType === "caldav" ? "calendar-home-set" : "addressbook-home-set"} href`);
		throw new Error("cannot find homeUrl");
	}
	const result = new URL(homeHref, account.principalUrl).href;
	debug$1(`Fetched home url ${result}`);
	return result;
};
const createAccount = async (params) => {
	const { account, headers, loadCollections = false, loadObjects = false, headersToExclude, fetchOptions = {}, fetch: fetchOverride } = params;
	const newAccount = { ...account };
	const discoveredRootUrl = account.rootUrl ?? await serviceDiscovery({
		account,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	if (account.rootUrl) newAccount.rootUrl = account.rootUrl;
	else if (account.principalUrl) newAccount.rootUrl = discoveredRootUrl;
	else {
		const findPrincipalUrl = async (rootUrls, index = 0, lastPrincipalError) => {
			const rootUrl = rootUrls[index];
			if (!rootUrl) throw lastPrincipalError ?? /* @__PURE__ */ new Error("cannot find principalUrl");
			try {
				return {
					rootUrl,
					principalUrl: await fetchPrincipalUrl({
						account: {
							...newAccount,
							rootUrl
						},
						headers: excludeHeaders(headers, headersToExclude),
						headersToExclude,
						fetchOptions,
						fetch: fetchOverride
					})
				};
			} catch (err) {
				if (err instanceof DigestUnsupportedError) throw err;
				const isCredentialsError = lastPrincipalError?.message.startsWith("Invalid credentials");
				return findPrincipalUrl(rootUrls, index + 1, isCredentialsError ? lastPrincipalError : err);
			}
		};
		const { rootUrl, principalUrl } = await findPrincipalUrl(getCandidateRootUrls(account.serverUrl, discoveredRootUrl));
		newAccount.rootUrl = rootUrl;
		newAccount.principalUrl = principalUrl;
	}
	newAccount.principalUrl = account.principalUrl ?? newAccount.principalUrl ?? await fetchPrincipalUrl({
		account: newAccount,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	newAccount.homeUrl = account.homeUrl ?? await fetchHomeUrl({
		account: newAccount,
		headers: excludeHeaders(headers, headersToExclude),
		headersToExclude,
		fetchOptions,
		fetch: fetchOverride
	});
	if (loadCollections || loadObjects) {
		if (account.accountType === "caldav") newAccount.calendars = await fetchCalendars({
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			account: newAccount,
			fetchOptions,
			fetch: fetchOverride
		});
		else if (account.accountType === "carddav") newAccount.addressBooks = await fetchAddressBooks({
			headers: excludeHeaders(headers, headersToExclude),
			headersToExclude,
			account: newAccount,
			fetchOptions,
			fetch: fetchOverride
		});
	}
	if (loadObjects) {
		if (account.accountType === "caldav" && newAccount.calendars) newAccount.calendars = await Promise.all(newAccount.calendars.map(async (cal) => ({
			...cal,
			objects: await fetchCalendarObjects({
				calendar: cal,
				filters: { "comp-filter": { _attributes: { name: "VCALENDAR" } } },
				urlFilter: (url) => getDAVUrlKey(url, cal.url) !== getDAVUrlKey(cal.url, cal.url),
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			})
		})));
		else if (account.accountType === "carddav" && newAccount.addressBooks) newAccount.addressBooks = await Promise.all(newAccount.addressBooks.map(async (addr) => ({
			...addr,
			objects: await fetchVCards({
				addressBook: addr,
				headers: excludeHeaders(headers, headersToExclude),
				headersToExclude,
				fetchOptions,
				fetch: fetchOverride
			})
		})));
	}
	return newAccount;
};
//#endregion
//#region src/util/tokenExpiry.ts
const EXPIRY_MARGIN_MS = 6e4;
/** Whether a token expiring at `expiration` (ms since epoch) can still be sent. */
const isTokenUnexpired = (expiration) => Date.now() < expiration - EXPIRY_MARGIN_MS;
/** Expiration timestamp for an OAuth `expires_in`, which some providers send as a string. */
const getTokenExpiration = (expiresIn) => {
	const seconds = typeof expiresIn === "string" && expiresIn.trim() !== "" ? Number(expiresIn) : expiresIn;
	return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? Date.now() + seconds * 1e3 : void 0;
};
//#endregion
//#region src/util/authHelpers.ts
var authHelpers_exports = /* @__PURE__ */ __exportAll({
	defaultParam: () => defaultParam,
	fetchOauthTokens: () => fetchOauthTokens,
	getBasicAuthHeaders: () => getBasicAuthHeaders,
	getBearerAuthHeaders: () => getBearerAuthHeaders,
	getOauthHeaders: () => getOauthHeaders,
	refreshAccessToken: () => refreshAccessToken
});
const debug = (0, import_browser.default)("tsdav:authHelper");
const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const NON_LATIN1_BASIC_AUTH_MESSAGE = "The string to be encoded contains characters outside of the Latin1 range.";
var InvalidCharacterError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "InvalidCharacterError";
	}
};
const assertLatin1 = (charCode) => {
	if (charCode > 255) throw new InvalidCharacterError(NON_LATIN1_BASIC_AUTH_MESSAGE);
};
const encodeBase64 = (input) => {
	let output = "";
	let position = 0;
	while (position < input.length) {
		const first = input.charCodeAt(position);
		position += 1;
		assertLatin1(first);
		if (position === input.length) {
			output += BASE64_ALPHABET[Math.floor(first / 4)];
			output += `${BASE64_ALPHABET[first % 4 * 16]}==`;
			break;
		}
		const second = input.charCodeAt(position);
		position += 1;
		assertLatin1(second);
		if (position === input.length) {
			output += BASE64_ALPHABET[Math.floor(first / 4)];
			output += BASE64_ALPHABET[first % 4 * 16 + Math.floor(second / 16)];
			output += `${BASE64_ALPHABET[second % 16 * 4]}=`;
			break;
		}
		const third = input.charCodeAt(position);
		position += 1;
		assertLatin1(third);
		output += BASE64_ALPHABET[Math.floor(first / 4)];
		output += BASE64_ALPHABET[first % 4 * 16 + Math.floor(second / 16)];
		output += BASE64_ALPHABET[second % 16 * 4 + Math.floor(third / 64)];
		output += BASE64_ALPHABET[third % 64];
	}
	return output;
};
/**
* Provide given params as default params to given function with optional params.
*
* suitable only for one param functions
* params are shallow merged
*/
const defaultParam = (fn, params) => (...args) => {
	const overrides = args[0];
	const mergedParams = {
		...params,
		...overrides
	};
	if (params.headers || overrides?.headers) mergedParams.headers = mergeHeaders(params.headers, overrides?.headers);
	if (params.fetchOptions || overrides?.fetchOptions) {
		const baseOptions = params.fetchOptions;
		const overrideOptions = overrides?.fetchOptions;
		const mergedFetchOptions = {
			...baseOptions,
			...overrideOptions
		};
		if (baseOptions?.headers || overrideOptions?.headers) mergedFetchOptions.headers = mergeHeaders(baseOptions?.headers, overrideOptions?.headers);
		mergedParams.fetchOptions = mergedFetchOptions;
	}
	return fn(mergedParams);
};
const getBasicAuthHeaders = (credentials) => {
	debug(`Basic auth token generated for user "${credentials.username ?? ""}"`);
	return { authorization: `Basic ${encodeBase64(`${credentials.username ?? ""}:${credentials.password ?? ""}`)}` };
};
const getBearerAuthHeaders = (credentials) => {
	if (!credentials.accessToken) return {};
	return { authorization: `Bearer ${credentials.accessToken}` };
};
const fetchOauthTokens = async (credentials, fetchOptions, fetchOverride) => {
	const requireFields = [
		"authorizationCode",
		"redirectUrl",
		"clientId",
		"clientSecret",
		"tokenUrl"
	];
	if (!hasFields(credentials, requireFields)) throw new Error(`Oauth credentials missing: ${findMissingFieldNames(credentials, requireFields)}`);
	const param = new URLSearchParams({
		grant_type: "authorization_code",
		code: credentials.authorizationCode,
		redirect_uri: credentials.redirectUrl,
		client_id: credentials.clientId,
		client_secret: credentials.clientSecret
	});
	debug(`Fetching oauth tokens from ${credentials.tokenUrl}`);
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions ?? {};
	const response = await requestFetch(credentials.tokenUrl, {
		...fetchOptionsWithoutHeaders,
		method: "POST",
		body: param.toString(),
		headers: mergeHeaders({ "content-type": "application/x-www-form-urlencoded" }, fetchHeaders)
	});
	if (response.ok) return await response.json();
	debug(`Fetch Oauth tokens failed with status ${response.status}`);
	return {};
};
const refreshAccessToken = async (credentials, fetchOptions, fetchOverride) => {
	const requireFields = [
		"refreshToken",
		"clientId",
		"clientSecret",
		"tokenUrl"
	];
	if (!hasFields(credentials, requireFields)) throw new Error(`Oauth credentials missing: ${findMissingFieldNames(credentials, requireFields)}`);
	const param = new URLSearchParams({
		client_id: credentials.clientId,
		client_secret: credentials.clientSecret,
		refresh_token: credentials.refreshToken,
		grant_type: "refresh_token"
	});
	const requestFetch = fetchOverride ?? fetch;
	const { headers: fetchHeaders, ...fetchOptionsWithoutHeaders } = fetchOptions ?? {};
	const response = await requestFetch(credentials.tokenUrl, {
		...fetchOptionsWithoutHeaders,
		method: "POST",
		body: param.toString(),
		headers: mergeHeaders({ "Content-Type": "application/x-www-form-urlencoded" }, fetchHeaders)
	});
	if (response.ok) return await response.json();
	debug(`Refresh access token failed with status ${response.status}`);
	return {};
};
/**
* Resolve OAuth headers for the given credentials.
*
* This will mutate `credentials` in-place with the freshly issued
* `accessToken`, `refreshToken` (if rotated by the provider), and an
* `expiration` timestamp (ms since epoch). Callers that persist credentials
* across sessions should re-read these fields from the same credentials
* object after this call.
*/
const getOauthHeaders = async (credentials, fetchOptions, fetchOverride) => {
	debug("Fetching oauth headers");
	let tokens = {};
	let didRefresh = false;
	if (credentials.accessToken && (credentials.expiration == null && !credentials.refreshToken || credentials.expiration != null && isTokenUnexpired(credentials.expiration))) tokens = {
		access_token: credentials.accessToken,
		refresh_token: credentials.refreshToken
	};
	else {
		tokens = credentials.refreshToken ? await refreshAccessToken(credentials, fetchOptions, fetchOverride) : await fetchOauthTokens(credentials, fetchOptions, fetchOverride);
		didRefresh = true;
	}
	if (didRefresh) {
		if (tokens.access_token) credentials.accessToken = tokens.access_token;
		if (tokens.refresh_token) credentials.refreshToken = tokens.refresh_token;
		if (tokens.access_token) credentials.expiration = getTokenExpiration(tokens.expires_in);
	}
	debug("Oauth tokens obtained");
	return {
		tokens,
		headers: tokens.access_token ? { authorization: `Bearer ${tokens.access_token}` } : {}
	};
};
//#endregion
//#region src/client.ts
var client_exports = /* @__PURE__ */ __exportAll({
	DAVClient: () => DAVClient,
	createDAVClient: () => createDAVClient
});
const mergeFetchOptions = (base, override) => {
	if (!override) return base ?? {};
	if (!base) return override;
	const merged = {
		...base,
		...override
	};
	if (base.headers || override.headers) merged.headers = mergeHeaders(base.headers, override.headers);
	return merged;
};
const resolveAuthHeaders = async (client, fetchOptions = client.fetchOptions, fetchOverride = client.fetchOverride) => {
	switch (client.authMethod) {
		case "Basic": return getBasicAuthHeaders(client.credentials);
		case "Bearer": return getBearerAuthHeaders(client.credentials);
		case "Oauth": {
			const { headers } = await getOauthHeaders(client.credentials, fetchOptions, fetchOverride);
			if (!headers.authorization) throw new Error("OAuth authentication failed: token endpoint returned no access token");
			return headers;
		}
		case "Digest": return client.credentials.digestString != null ? { Authorization: `Digest ${client.credentials.digestString}` } : {};
		case "Custom":
			if (!client.authFunction) throw new Error("authMethod 'Custom' requires an authFunction to produce request headers");
			return await client.authFunction(client.credentials) ?? {};
		default: throw new Error("Invalid auth method");
	}
};
const digestStates = /* @__PURE__ */ new WeakMap();
/**
* The `fetch` used for a client's DAV requests. With `authMethod: 'Digest'`
* and a username/password it adds the Digest handshake. Basic clients get it
* too, inactive until a server answers with a Digest-only challenge, so users
* need not know which scheme their server uses. Excluding the `Authorization`
* header via `headersToExclude` opts out of both.
*/
const authFetch = (client, fetchOverride = client.fetchOverride, headersToExclude, requestHeaders = client.fetchOptions?.headers) => {
	const digest = client.authMethod === "Digest" && client.credentials.digestString == null;
	if (!digest && client.authMethod !== "Basic" || new Headers(requestHeaders).has("authorization") || headersToExclude?.some((header) => header.toLowerCase() === "authorization")) return fetchOverride;
	let entry = digestStates.get(client);
	const { username, password } = client.credentials;
	if (!entry || entry.authMethod !== client.authMethod || entry.username !== username || entry.password !== password) {
		entry = {
			state: createDigestAuthState(digest),
			authMethod: client.authMethod,
			username,
			password
		};
		digestStates.set(client, entry);
	}
	return createDigestFetch({
		credentials: client.credentials,
		fetch: fetchOverride,
		state: entry.state
	});
};
const createDAVClient = async (params) => {
	const client = new DAVClient(params);
	client.authHeaders = await resolveAuthHeaders(client);
	client.account = params.defaultAccountType ? await createAccount({
		account: {
			serverUrl: params.serverUrl,
			credentials: params.credentials,
			accountType: params.defaultAccountType
		},
		headers: client.authHeaders,
		fetchOptions: client.fetchOptions,
		fetch: authFetch(client)
	}) : void 0;
	return {
		davRequest: client.davRequest.bind(client),
		propfind: client.propfind.bind(client),
		createAccount: async (...args) => {
			if (!args[0].account.accountType) throw new Error("createAccount requires an accountType; pass one via `account.accountType`.");
			return client.createAccount(...args);
		},
		createObject: client.createObject.bind(client),
		updateObject: client.updateObject.bind(client),
		deleteObject: client.deleteObject.bind(client),
		calendarQuery: client.calendarQuery.bind(client),
		addressBookQuery: client.addressBookQuery.bind(client),
		collectionQuery: client.collectionQuery.bind(client),
		makeCollection: client.makeCollection.bind(client),
		calendarMultiGet: client.calendarMultiGet.bind(client),
		makeCalendar: client.makeCalendar.bind(client),
		freeBusyQuery: client.freeBusyQuery.bind(client),
		syncCollection: client.syncCollection.bind(client),
		supportedReportSet: client.supportedReportSet.bind(client),
		isCollectionDirty: client.isCollectionDirty.bind(client),
		smartCollectionSync: client.smartCollectionSync.bind(client),
		smartCollectionSyncDetailed: client.smartCollectionSyncDetailed.bind(client),
		fetchCalendars: client.fetchCalendars.bind(client),
		fetchCalendarUserAddresses: client.fetchCalendarUserAddresses.bind(client),
		fetchCalendarObjects: client.fetchCalendarObjects.bind(client),
		createCalendarObject: client.createCalendarObject.bind(client),
		updateCalendarObject: client.updateCalendarObject.bind(client),
		deleteCalendarObject: client.deleteCalendarObject.bind(client),
		syncCalendars: client.syncCalendars.bind(client),
		syncCalendarsDetailed: client.syncCalendarsDetailed.bind(client),
		fetchAddressBooks: client.fetchAddressBooks.bind(client),
		addressBookMultiGet: client.addressBookMultiGet.bind(client),
		fetchVCards: client.fetchVCards.bind(client),
		createVCard: client.createVCard.bind(client),
		updateVCard: client.updateVCard.bind(client),
		deleteVCard: client.deleteVCard.bind(client)
	};
};
var DAVClient = class {
	constructor(params) {
		this.serverUrl = params.serverUrl;
		this.credentials = params.credentials;
		this.authMethod = params.authMethod ?? "Basic";
		this.accountType = params.defaultAccountType ?? "caldav";
		this.authFunction = params.authFunction;
		this.fetchOptions = params.fetchOptions ?? {};
		this.fetchOverride = params.fetch;
		this.calendarMultiGet = this.calendarMultiGet.bind(this);
		this.addressBookMultiGet = this.addressBookMultiGet.bind(this);
	}
	async authenticate(force = false, fetchOptions = this.fetchOptions, fetchOverride = this.fetchOverride) {
		if (!force && this.authMethod !== "Oauth") {
			if (this.authHeaders) return;
			if (this.authMethod === "Basic" && this.credentials.username == null && this.credentials.password == null || this.authMethod === "Bearer" && this.credentials.accessToken == null || this.authMethod === "Custom" && !this.authFunction || this.authMethod === "Digest") return;
			if (this.authMethod !== "Basic" && this.authMethod !== "Bearer" && this.authMethod !== "Custom") return;
			this.authHeaders = await resolveAuthHeaders(this, fetchOptions, fetchOverride);
			return;
		}
		if (!force && this.authHeaders && this.credentials.accessToken && (this.credentials.expiration == null || isTokenUnexpired(this.credentials.expiration))) {
			this.authHeaders = { authorization: `Bearer ${this.credentials.accessToken}` };
			return;
		}
		if (this.authentication) return this.authentication;
		const authenticate = async () => {
			this.authHeaders = await resolveAuthHeaders(this, fetchOptions, fetchOverride);
		};
		this.authentication = authenticate();
		try {
			await this.authentication;
		} finally {
			this.authentication = void 0;
		}
	}
	async requestDefaults(params) {
		const mergedFetchOptions = mergeFetchOptions(this.fetchOptions, params?.fetchOptions);
		await this.authenticate(false, mergedFetchOptions, params?.fetch ?? this.fetchOverride);
		const defaultHeaders = mergeHeaders(this.authHeaders, this.fetchOptions?.headers);
		const { headers: _mergedHeaders, ...restMergedFetchOptions } = mergedFetchOptions;
		const effectiveFetchOptions = params?.fetchOptions?.headers != null ? {
			...restMergedFetchOptions,
			headers: params.fetchOptions.headers
		} : restMergedFetchOptions;
		return {
			url: this.serverUrl,
			headers: defaultHeaders,
			account: this.account,
			fetchOptions: effectiveFetchOptions,
			fetch: authFetch(this, params?.fetch, params?.headersToExclude, mergeHeaders(this.fetchOptions?.headers, params?.headers, params?.init?.headers, params?.fetchOptions?.headers))
		};
	}
	async invoke(fn, params) {
		const defaults = await this.requestDefaults(params);
		const callParams = params ? {
			...params,
			fetch: defaults.fetch
		} : params;
		return await defaultParam(fn, defaults)(...[callParams]);
	}
	async login(options) {
		await this.authenticate(true);
		this.account = this.accountType ? await createAccount({
			account: {
				serverUrl: this.serverUrl,
				credentials: this.credentials,
				accountType: this.accountType
			},
			headers: this.authHeaders,
			loadCollections: options?.loadCollections,
			loadObjects: options?.loadObjects,
			fetchOptions: this.fetchOptions,
			fetch: authFetch(this)
		}) : void 0;
	}
	async davRequest(params0) {
		const { init, fetchOptions: _fetchOptions, ...rest } = params0;
		const { headers, ...restInit } = init;
		const defaults = await this.requestDefaults(params0);
		return davRequest({
			...rest,
			init: {
				...restInit,
				headers: mergeHeaders(defaults.headers, headers)
			},
			fetchOptions: defaults.fetchOptions,
			fetch: defaults.fetch
		});
	}
	async createObject(...params) {
		return this.invoke(createObject, params[0]);
	}
	async updateObject(...params) {
		return this.invoke(updateObject, params[0]);
	}
	async deleteObject(...params) {
		return this.invoke(deleteObject, params[0]);
	}
	async propfind(...params) {
		return this.invoke(propfind, params[0]);
	}
	async createAccount(params0) {
		const { account, headers, headersToExclude, loadCollections, loadObjects } = params0;
		const defaults = await this.requestDefaults(params0);
		const accountType = account.accountType ?? this.accountType;
		if (!accountType) throw new Error("createAccount requires an accountType; pass one via `account.accountType` or configure `defaultAccountType` on the DAVClient.");
		return createAccount({
			account: {
				serverUrl: this.serverUrl,
				credentials: this.credentials,
				...account,
				accountType
			},
			headers: mergeHeaders(defaults.headers, headers),
			headersToExclude,
			loadCollections,
			loadObjects,
			fetchOptions: defaults.fetchOptions,
			fetch: defaults.fetch
		});
	}
	async collectionQuery(...params) {
		return this.invoke(collectionQuery, params[0]);
	}
	async makeCollection(...params) {
		return this.invoke(makeCollection, params[0]);
	}
	async syncCollection(...params) {
		return this.invoke(syncCollection, params[0]);
	}
	async supportedReportSet(...params) {
		return this.invoke(supportedReportSet, params[0]);
	}
	async isCollectionDirty(...params) {
		return this.invoke(isCollectionDirty, params[0]);
	}
	async smartCollectionSync(...params) {
		return this.invoke(smartCollectionSync, params[0]);
	}
	async smartCollectionSyncDetailed(param) {
		return this.invoke(smartCollectionSyncDetailed, param);
	}
	async calendarQuery(...params) {
		return this.invoke(calendarQuery, params[0]);
	}
	async makeCalendar(...params) {
		return this.invoke(makeCalendar, params[0]);
	}
	async freeBusyQuery(...params) {
		return this.invoke(freeBusyQuery, params[0]);
	}
	async calendarMultiGet(...params) {
		return this.invoke(calendarMultiGet, params[0]);
	}
	async fetchCalendars(...params) {
		return this.invoke(fetchCalendars, params[0]);
	}
	async fetchCalendarUserAddresses(...params) {
		return this.invoke(fetchCalendarUserAddresses, params[0]);
	}
	async fetchCalendarObjects(...params) {
		return this.invoke(fetchCalendarObjects, params[0]);
	}
	async createCalendarObject(...params) {
		return this.invoke(createCalendarObject, params[0]);
	}
	async updateCalendarObject(...params) {
		return this.invoke(updateCalendarObject, params[0]);
	}
	async deleteCalendarObject(...params) {
		return this.invoke(deleteCalendarObject, params[0]);
	}
	async syncCalendars(...params) {
		return this.invoke(syncCalendars, params[0]);
	}
	async syncCalendarsDetailed(...params) {
		return this.invoke(syncCalendarsDetailed, params[0]);
	}
	async addressBookQuery(...params) {
		return this.invoke(addressBookQuery, params[0]);
	}
	async addressBookMultiGet(...params) {
		return this.invoke(addressBookMultiGet, params[0]);
	}
	async fetchAddressBooks(...params) {
		return this.invoke(fetchAddressBooks, params[0]);
	}
	async fetchVCards(...params) {
		return this.invoke(fetchVCards, params[0]);
	}
	async createVCard(...params) {
		return this.invoke(createVCard, params[0]);
	}
	async updateVCard(...params) {
		return this.invoke(updateVCard, params[0]);
	}
	async deleteVCard(...params) {
		return this.invoke(deleteVCard, params[0]);
	}
};
//#endregion
//#region src/index.ts
var src_default = {
	DAVNamespace,
	DAVNamespaceShort,
	DAVAttributeMap,
	ICALObjects,
	...client_exports,
	...request_exports,
	...collection_exports,
	...account_exports,
	...addressBook_exports,
	...calendar_exports,
	...authHelpers_exports,
	...requestHelpers_exports
};
//#endregion
export { DAVAttributeMap, DAVClient, DAVNamespace, DAVNamespaceShort, DigestUnsupportedError, ICALObjects, addressBookMultiGet, addressBookQuery, calendarMultiGet, calendarQuery, cleanupFalsy, collectionQuery, createAccount, createCalendarObject, createDAVClient, createObject, createVCard, davRequest, src_default as default, deleteCalendarObject, deleteObject, deleteVCard, ensureTrailingSlash, excludeHeaders, fetchAddressBooks, fetchCalendarObjects, fetchCalendarUserAddresses, fetchCalendars, fetchHomeUrl, fetchOauthTokens, fetchPrincipalUrl, fetchVCards, freeBusyQuery, getBasicAuthHeaders, getBearerAuthHeaders, getDAVAttribute, getOauthHeaders, isCollectionDirty, makeCalendar, makeCollection, mergeHeaders, propfind, refreshAccessToken, serviceDiscovery, smartCollectionSync, smartCollectionSyncDetailed, supportedReportSet, syncCalendars, syncCalendarsDetailed, syncCollection, updateCalendarObject, updateObject, updateVCard, urlContains, urlEquals, urlMatches };
