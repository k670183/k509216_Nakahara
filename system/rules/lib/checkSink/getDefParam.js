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
var getDefParam_exports = {};
__export(getDefParam_exports, {
  getDefParam: () => getDefParam
});
module.exports = __toCommonJS(getDefParam_exports);
var import_findVariable = require("../../utils/findVariable/index.js");
var import_getParent = require("../../utils/getParent.js");
var import_logger = require("../../utils/logger.js");
const getDefParam = ({
  callExpression,
  globalScope,
  paramNum = detectParamNum(callExpression)
}) => {
  if (callExpression.callee.type === "Identifier") {
    const def = (0, import_findVariable.getDef)({
      identifier: callExpression.callee,
      initialScope: globalScope
    });
    if (def) {
      return def.params?.[paramNum] ?? def.init?.params?.[paramNum] ?? null;
    }
  }
  return null;
};
const detectParamNum = (callExpression) => {
  const sourceInArg = (0, import_logger.getPrevLog)().parent?.node;
  if (sourceInArg === void 0) {
    return -1;
  }
  const sourceArg = (0, import_getParent.getParentArg)({
    callExpression,
    node: sourceInArg
  });
  return callExpression.arguments.findIndex((arg) => arg === sourceArg);
};
