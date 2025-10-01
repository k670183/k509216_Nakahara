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
var findVariable_exports = {};
__export(findVariable_exports, {
  getDef: () => getDef,
  getRefs: () => getRefs
});
module.exports = __toCommonJS(findVariable_exports);
var import_getParent = require("../../utils/getParent.js");
var import_node2string = require("../../utils/node2string.js");
var import_findScope = require("./findScope.js");
const findVariable = ({
  name,
  identifier,
  initialScope
}) => {
  if (identifier === void 0 && name === void 0) {
    throw new Error("need identifier or name");
  }
  let scope = initialScope;
  let varName = "";
  if (identifier) {
    varName = identifier.name;
    scope = (0, import_findScope.findScope)({
      initialScope,
      identifier
    });
  } else if (name) {
    varName = name;
  }
  while (scope) {
    const variable = scope.set.get(varName);
    if (variable) {
      return variable;
    }
    scope = scope.upper;
  }
  return null;
};
const getDef = ({
  name,
  identifier,
  initialScope
}) => {
  const variable = findVariable({ name, identifier, initialScope });
  return variable?.defs?.[0]?.node ?? null;
};
const getRefs = ({
  name,
  node,
  initialScope
}) => {
  switch (node?.type) {
    case "Identifier": {
      const references = findVariable({
        identifier: node,
        initialScope
      })?.references.map((ref) => ref.identifier);
      if (references) {
        return references.filter((ref) => ref !== node);
      }
      break;
    }
    case "MemberExpression": {
      const identifier = (0, import_getParent.getTopIdentifierFromMemberExpression)(node);
      const references = findVariable({
        identifier,
        initialScope
      })?.references.map((ref) => ref.identifier);
      if (references) {
        return references.filter((ref) => ref !== identifier).filter(
          (ref) => (0, import_node2string.identifierOrMemberExpression2string)(
            (0, import_getParent.getParentMemberExpression)(ref)
          ) === (0, import_node2string.identifierOrMemberExpression2string)(node)
        );
      }
      break;
    }
    default: {
      if (name !== void 0) {
        const references = findVariable({ name, initialScope })?.references.map(
          (ref) => ref.identifier
        );
        if (references) {
          return references;
        }
      }
      break;
    }
  }
  return null;
};
