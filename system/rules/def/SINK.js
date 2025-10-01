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
var SINK_exports = {};
__export(SINK_exports, {
  SINK: () => SINK
});
module.exports = __toCommonJS(SINK_exports);
const SINK = {
  callExpression: [
    "^(window\\.|globalThis\\.)?(document\\.)?location\\.assign$",
    "^(window\\.|globalThis\\.)?(document\\.)?location\\.replace$",
    "^(window\\.|globalThis\\.)?document\\.write$",
    "^(window\\.|globalThis\\.)?document\\.writeln$",
    "^(window\\.|globalThis\\.)?eval$",
    "^(window\\.|globalThis\\.)?setTimeout$",
    "^(window\\.|globalThis\\.)?.+\\.open$",
    "^(window\\.|globalThis\\.)?open$",
    "^(window\\.|globalThis\\.)?fetch$",
    "^(window\\.|globalThis\\.)?.+\\.createContextualFragment$",
    "^(window\\.|globalThis\\.)?.+\\.addEventListener$",
    "^(window\\.|globalThis\\.)?.+\\.setAttribute$",
    "^(window\\.|globalThis\\.)?.+\\.setAttributeNS$",
    "\\.insertAdjacentHTML$"
  ],
  assignmentExpression: [
    "innerHTML",
    "outerHTML",
    "action",
    "location",
    "src",
    "href",
    "data",
    "formAction",
    "value"
  ],
  newExpression: ["Function"]
};
