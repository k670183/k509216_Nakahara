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
var reportSinkSource_exports = {};
__export(reportSinkSource_exports, {
  reportSinkSource: () => reportSinkSource
});
module.exports = __toCommonJS(reportSinkSource_exports);
var import_logger = require("./logger.js");
const reportSinkSource = ({
  sink,
  source,
  report
}) => {
  (0, import_logger.addLog)({ log: { status: "report" } });
  console.debug("[exit] report");
  const id = Number(
    `${sink.loc?.start.column}${sink.loc?.start.line}${source.loc?.end.column}${source.loc?.end.line}`
  ).toString(16);
  report({
    node: source,
    message: `#${id} Source`
  });
  switch (sink.type) {
    case "CallExpression": {
      return report({
        node: sink,
        message: `#${id} Sink`,
        suggest: [
          {
            desc: "Insert sanitize function",
            *fix(fixer) {
              yield fixer.insertTextBefore(
                sink.arguments[0],
                "DOMPurify.sanitize("
              );
              yield fixer.insertTextAfter(sink.arguments.at(-1), ")");
            }
          }
        ]
      });
    }
    case "AssignmentExpression": {
      return report({
        node: sink,
        message: `#${id} Sink`,
        suggest: [
          {
            desc: "Insert sanitize function",
            *fix(fixer) {
              yield fixer.insertTextBefore(sink.right, "DOMPurify.sanitize(");
              yield fixer.insertTextAfter(sink.right, ")");
            }
          }
        ]
      });
    }
    default: {
      return report({
        node: sink,
        message: `#${id} Sink`
      });
    }
  }
};
