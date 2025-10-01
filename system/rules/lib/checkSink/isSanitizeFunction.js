"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var isSanitizeFunction_exports = {};
__export(isSanitizeFunction_exports, {
  isSanitizeFunction: () => isSanitizeFunction
});
module.exports = __toCommonJS(isSanitizeFunction_exports);
var import_SANITIZE = require("../../def/SANITIZE.js");
var import_node2string = require("../../utils/node2string.js");
const isSanitizeFunction = (callExpression) => {
  return import_SANITIZE.SANITZE.funcNames.includes((0, import_node2string.callExpression2string)(callExpression));
};
