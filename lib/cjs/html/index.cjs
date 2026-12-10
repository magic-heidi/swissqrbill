"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const swissqrbill = require("./swissqrbill.cjs");
const swissqrcode = require("./swissqrcode.cjs");
exports.SwissQRBill = swissqrbill.SwissQRBill;
exports.SwissQRCode = swissqrcode.SwissQRCode;
exports.renderQRCodeShapes = swissqrcode.renderQRCodeShapes;
