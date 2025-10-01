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
var logger_exports = {};
__export(logger_exports, {
  ROOTLOG: () => ROOTLOG,
  addLog: () => addLog,
  getLogJSON: () => getLogJSON,
  getPrevLog: () => getPrevLog
});
module.exports = __toCommonJS(logger_exports);
let ROOTLOG = {
  status: "ROOT",
  child: []
};
let prevLog = ROOTLOG;
const addLog = ({
  parentLog,
  log,
  node,
  sourceCode
}) => {
  if (node) {
    log.info ??= sourceCode.getText(node);
    log.loc ??= `${node.loc.start.line}:${node.loc.start.column}`;
    log.type ??= node.type;
  }
  if (parentLog === void 0) {
    log.parent = prevLog;
    log.node = node;
    prevLog.child.push(log);
  } else {
    log.parent = parentLog;
    log.node = node;
    parentLog.child.push(log);
  }
  prevLog = log;
  return log;
};
const getPrevLog = () => prevLog;
const getLogJSON = () => {
  traverse({});
  const json = JSON.stringify(ROOTLOG);
  ROOTLOG = {
    status: "ROOT",
    child: []
  };
  return json;
};
const traverse = ({
  Logs = ROOTLOG.child,
  callBack = (log) => {
    delete log.parent;
    delete log.node;
  }
}) => {
  for (const log of Logs) {
    callBack(log);
    if (log.child) {
      traverse({ Logs: log.child });
    }
  }
};
