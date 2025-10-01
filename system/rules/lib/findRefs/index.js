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
var findRefs_exports = {};
__export(findRefs_exports, {
  findRefs: () => findRefs
});
module.exports = __toCommonJS(findRefs_exports);
var import_SOURCE = require("../../def/SOURCE.js");
var import_checkSink = require("../../lib/checkSink/index.js");
var import_findVariable = require("../../utils/findVariable/index.js");
var import_getParent = require("../../utils/getParent.js");
var import_logger = require("../../utils/logger.js");
var import_node2string = require("../../utils/node2string.js");
const findRefs = ({
  node,
  name,
  globalScope,
  stackArr,
  stackRefs,
  report,
  parentLog,
  sourceCode
}) => {
  let refs = (0, import_findVariable.getRefs)({ name, node, initialScope: globalScope });
  if (refs === null) {
    (0, import_logger.addLog)({ log: { status: "findRefs", info: "no refs" } });
    return console.debug("[exit] no refs");
  }
  if (name) {
    refs = refs.filter((ref) => {
      const string = (0, import_node2string.identifierOrMemberExpression2string)(
        (0, import_getParent.getParentMemberExpression)(ref)
      );
      return import_SOURCE.SOURCE[name].some((re) => new RegExp(re).test(string));
    });
  } else {
    refs = refs.filter((ref) => !stackRefs.includes(ref));
  }
  if (refs.length === 0) {
    (0, import_logger.addLog)({ log: { status: "findRefs", info: "no refs" } });
    return console.debug("[exit] no refs");
  }
  if (node) {
    stackRefs.push(node);
  }
  stackRefs.push(...refs);
  const id = Math.random().toString(16).slice(-2).toUpperCase();
  console.debug(
    `
#${id} [findRefs]`,
    refs.map((identifier) => [identifier.name, identifier.loc.start])
  );
  for (let i = 0; i < refs.length; i++) {
    console.debug(`
#${id} [ref] ${i + 1}/${refs.length}`, [
      refs[i].name,
      refs[i].loc?.start
    ]);
    (0, import_checkSink.checkSink)({
      globalScope,
      parentNode: refs[i].parent,
      report,
      stackArr: name === void 0 ? stackArr : [],
      stackRefs,
      parentLog: (0, import_logger.addLog)({
        parentLog,
        log: {
          status: "findRefs",
          info: name ?? refs[i].name,
          child: []
        },
        node: refs[i],
        sourceCode
      }),
      sourceCode
    });
  }
};
