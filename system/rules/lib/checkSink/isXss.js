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
var isXss_exports = {};
__export(isXss_exports, {
  isXss: () => isXss
});
module.exports = __toCommonJS(isXss_exports);
var import_SINK = require("../../def/SINK.js");
var import_node2string = require("../../utils/node2string.js");
const isXss = ({
  node
}) => {
  switch (node.type) {
    case "CallExpression": {
      return import_SINK.SINK.callExpression.some(
        (re) => new RegExp(re).test((0, import_node2string.callExpression2string)(node))
      );
    }
    case "AssignmentExpression": {
      let identifier;
      if (node.left.type === "Identifier") {
        identifier = node.left;
      } else if (node.left.type === "MemberExpression") {
        identifier = node.left.property;
      }
      return import_SINK.SINK.assignmentExpression.some(
        (re) => new RegExp(re).test(identifier.name)
      );
    }
    case "NewExpression": {
      return import_SINK.SINK.newExpression.some(
        (re) => new RegExp(re).test(node.callee.name)
      );
    }
  }
};
