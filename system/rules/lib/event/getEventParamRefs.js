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
var getEventParamRefs_exports = {};
__export(getEventParamRefs_exports, {
  getEventParamRefs: () => getEventParamRefs
});
module.exports = __toCommonJS(getEventParamRefs_exports);
var import_findVariable = require("../../utils/findVariable/index.js");
const getEventParamRefs = ({
  callExpression,
  globalScope
}) => {
  if (callExpression.callee.type === "MemberExpression" && callExpression.callee.property.type === "Identifier" && callExpression.callee.property.name === "addEventListener" && callExpression.arguments[1].type === "Identifier") {
    const def = (0, import_findVariable.getDef)({
      initialScope: globalScope,
      identifier: callExpression.arguments[1]
    });
    if (def) {
      const eventParam = def.params?.[0] ?? def.init?.params?.[0];
      const eventParamRefs = (0, import_findVariable.getRefs)({
        initialScope: globalScope,
        node: eventParam
      });
      if (eventParamRefs && eventParamRefs.length > 0) {
        return eventParamRefs;
      }
    }
  }
  return [];
};
