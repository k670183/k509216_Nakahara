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
var findScope_exports = {};
__export(findScope_exports, {
  findScope: () => findScope
});
module.exports = __toCommonJS(findScope_exports);
const findScope = ({
  initialScope,
  identifier
}) => {
  const location = identifier.range?.[0];
  let found = false;
  let returnScope = initialScope;
  do {
    found = false;
    for (const childScope of returnScope.childScopes) {
      const range = childScope.block.range;
      if (range?.length && location && range?.[0] <= location && location < range?.[1]) {
        returnScope = childScope;
        found = true;
        break;
      }
    }
  } while (found);
  return returnScope ?? null;
};
