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
var node2string_exports = {};
__export(node2string_exports, {
  callExpression2string: () => callExpression2string,
  identifierOrMemberExpression2string: () => identifierOrMemberExpression2string
});
module.exports = __toCommonJS(node2string_exports);
const callExpression2string = (callExpression) => {
  if (callExpression.callee.type === "MemberExpression" || callExpression.callee.type === "Identifier") {
    return identifierOrMemberExpression2string(callExpression.callee);
  }
  throw new Error(
    `callExpression.callee.type ${callExpression.callee.type} is not supported`
  );
};
const identifierOrMemberExpression2string = (node) => {
  if (node.type === "Identifier") {
    return node.name;
  }
  let child = node;
  const arr = [];
  while (child.type === "MemberExpression") {
    arr.push(child.property.name);
    child = child.object;
  }
  arr.push(child.name);
  return arr.reverse().join(".");
};
