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
var checkSink_exports = {};
__export(checkSink_exports, {
  checkSink: () => checkSink
});
module.exports = __toCommonJS(checkSink_exports);
var import_findRefs = require("../../lib/findRefs/index.js");
var import_findVariable = require("../../utils/findVariable/index.js");
var import_getParent = require("../../utils/getParent.js");
var import_logger = require("../../utils/logger.js");
var import_reportSinkSource = require("../../utils/reportSinkSource.js");
var import_getDefParam = require("./getDefParam.js");
var import_isSanitizeFunction = require("./isSanitizeFunction.js");
var import_isXss = require("./isXss.js");
const checkSink = ({
  parentNode,
  report,
  globalScope,
  stackArr,
  stackRefs,
  parentLog,
  sourceCode
}) => {
  parentLog = (0, import_logger.addLog)({
    parentLog,
    log: {
      status: "checkSink",
      child: []
    },
    node: parentNode,
    sourceCode
  });
  stackArr.push(parentNode);
  console.debug("-> [checkSink]", parentNode.type, parentNode.loc?.start);
  console.debug(
    "stackArr",
    stackArr.map((v) => [v.type, v.loc?.start])
  );
  switch (parentNode.type) {
    case "CallExpression": {
      if (parentNode.callee.type === "MemberExpression" && parentNode.callee.property.type === "Identifier" && (parentNode.callee.property.name === "then" || parentNode.callee.property.name === "catch" || parentNode.callee.property.name === "finally") && (parentNode.arguments[0].type === "ArrowFunctionExpression" || parentNode.arguments[0].type === "FunctionExpression")) {
        (0, import_findRefs.findRefs)({
          node: parentNode.arguments[0].params[0],
          globalScope,
          report,
          parentLog,
          stackArr,
          stackRefs,
          sourceCode
        });
        break;
      }
      if (parentNode.callee !== (0, import_logger.getPrevLog)()?.parent?.node) {
        if ((0, import_isSanitizeFunction.isSanitizeFunction)(parentNode)) {
          (0, import_logger.addLog)({ log: { status: "findRefs", info: "sanitized" } });
          return console.debug("[exit] SANITIZED");
        }
        if ((0, import_isXss.isXss)({ node: parentNode })) {
          return (0, import_reportSinkSource.reportSinkSource)({
            sink: parentNode,
            source: stackArr[0],
            report
          });
        }
        if (parentNode.callee.type === "Identifier") {
          const defNode = (0, import_findVariable.getDef)({
            identifier: parentNode.callee,
            initialScope: globalScope
          });
          if (defNode?.parent.type === "NewExpression" && defNode.parent.parent.type === "VariableDeclarator" && defNode.parent.callee.name === "Promise" && defNode.params.map((identifier) => identifier.name).includes(parentNode.callee.name)) {
            (0, import_findRefs.findRefs)({
              node: defNode.parent.parent.id,
              globalScope,
              report,
              parentLog: (0, import_logger.addLog)({
                log: { status: "Promise", child: [] },
                node: defNode.parent.parent.id,
                sourceCode
              }),
              stackArr,
              stackRefs,
              sourceCode
            });
            break;
          }
        }
        const defParam = (0, import_getDefParam.getDefParam)({
          callExpression: parentNode,
          globalScope
        });
        if (defParam) {
          (0, import_findRefs.findRefs)({
            node: defParam,
            globalScope,
            report,
            parentLog: (0, import_logger.addLog)({
              log: { status: "getDefParam", child: [] },
              node: defParam,
              sourceCode
            }),
            stackArr,
            stackRefs,
            sourceCode
          });
          break;
        }
      }
      checkSink({
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode
      });
      break;
    }
    case "VariableDeclarator": {
      (0, import_findRefs.findRefs)({
        node: parentNode.id,
        globalScope,
        stackArr,
        report,
        stackRefs,
        parentLog,
        sourceCode
      });
      break;
    }
    case "AssignmentExpression": {
      if (parentNode.left !== (0, import_logger.getPrevLog)()?.parent?.node && (0, import_isXss.isXss)({ node: parentNode })) {
        return (0, import_reportSinkSource.reportSinkSource)({
          sink: parentNode,
          source: stackArr[0],
          report
        });
      }
      (0, import_findRefs.findRefs)({
        node: parentNode.left,
        globalScope,
        stackArr,
        report,
        stackRefs,
        parentLog,
        sourceCode
      });
      break;
    }
    case "NewExpression": {
      if ((0, import_isXss.isXss)({ node: parentNode })) {
        return (0, import_reportSinkSource.reportSinkSource)({
          sink: parentNode,
          source: stackArr[0],
          report
        });
      }
      {
        checkSink({
          globalScope,
          parentNode: parentNode.parent,
          report,
          stackArr,
          stackRefs,
          parentLog,
          sourceCode
        });
      }
      break;
    }
    case "ReturnStatement": {
      const parentFunctionIdentifier = (0, import_getParent.getParentFunctionIdentifier)(parentNode);
      if (parentFunctionIdentifier) {
        (0, import_findRefs.findRefs)({
          globalScope,
          report,
          stackRefs,
          stackArr,
          node: parentFunctionIdentifier,
          parentLog,
          sourceCode
        });
      } else {
        if ((0, import_getParent.getParentFunction)(parentNode).parent.callee.property.name === "then" && (0, import_getParent.getParentFunction)(parentNode).parent.parent.type === "MemberExpression" && (0, import_getParent.getParentFunction)(parentNode).parent.parent.parent.type === "CallExpression") {
          const nextThenFuntion = (0, import_getParent.getParentFunction)(parentNode).parent.parent.parent.arguments[0];
          (0, import_findRefs.findRefs)({
            globalScope,
            report,
            stackRefs,
            stackArr,
            node: nextThenFuntion.params[0],
            parentLog,
            sourceCode
          });
        }
      }
      break;
    }
    case "BinaryExpression": {
      checkSink({
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode
      });
      break;
    }
    case "MemberExpression": {
      checkSink({
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode
      });
      break;
    }
    case "AwaitExpression": {
      checkSink({
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode
      });
      break;
    }
    default: {
      (0, import_logger.addLog)({ log: { status: "checkSink", info: "out of statement" } });
      return console.debug(`[exit] ${parentNode.type} is not supported`);
    }
  }
};
