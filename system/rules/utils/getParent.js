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
var getParent_exports = {};
__export(getParent_exports, {
  getParentArg: () => getParentArg,
  getParentFunction: () => getParentFunction,
  getParentFunctionIdentifier: () => getParentFunctionIdentifier,
  getParentMemberExpression: () => getParentMemberExpression,
  getTopIdentifierFromMemberExpression: () => getTopIdentifierFromMemberExpression
});
module.exports = __toCommonJS(getParent_exports);
const getParentMemberExpression = (node) => {
  let parentNode = node.parent;
  if (parentNode.type !== "MemberExpression") {
    return node;
  }
  while (parentNode.parent.type === "MemberExpression") {
    parentNode = parentNode.parent;
  }
  return parentNode;
};
const getParentFunction = (node) => {
  let parentNode = node.parent;
  while (["BlockStatement", "ForStatement", "IfStatement"].includes(parentNode.type)) {
    if ([
      "FunctionDeclaration",
      "ArrowFunctionExpression",
      "FunctionExpression"
    ].includes(parentNode.type)) {
      break;
    }
    parentNode = parentNode.parent;
  }
  return parentNode;
};
const getParentFunctionIdentifier = (node) => {
  const parentNode = getParentFunction(node);
  switch (parentNode.type) {
    case "FunctionDeclaration": {
      return parentNode.id;
    }
    case "ArrowFunctionExpression": {
      return parentNode.parent.id;
    }
    case "FunctionExpression": {
      return parentNode.parent.id;
    }
  }
};
const getTopIdentifierFromMemberExpression = (node) => {
  let currentNode = node.object;
  while (currentNode.type === "MemberExpression") {
    currentNode = currentNode.object;
  }
  return currentNode;
};
const getParentArg = ({
  callExpression,
  node
}) => {
  let currentNode = node.parent;
  while (["MemberExpression", "BinaryExpression"].includes(currentNode.type)) {
    if (currentNode.parent === callExpression) {
      return currentNode;
    }
    currentNode = currentNode.parent;
  }
  return node;
};
