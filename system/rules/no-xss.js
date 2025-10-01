"use strict";
var import_SOURCE = require("./def/SOURCE.js");
var import_checkSink = require("./lib/checkSink/index.js");
var import_getEventParamRefs = require("./lib/event/getEventParamRefs.js");
var import_findRefs = require("./lib/findRefs/index.js");
var import_logger = require("./utils/logger.js");
if (process.env.DEBUG !== "true")
  console.debug = () => {
  };
const rule = {
  meta: {
    hasSuggestions: true
  },
  create: ({ report, getScope, getSourceCode }) => {
    const globalScope = getScope();
    const sourceCode = getSourceCode();
    for (const variable of import_SOURCE.SOURCE.variables) {
      const variableLog = (0, import_logger.addLog)({
        parentLog: import_logger.ROOTLOG,
        log: { status: variable, child: [] }
      });
      console.debug(`
---${variable}---`);
      (0, import_findRefs.findRefs)({
        globalScope,
        report,
        name: variable,
        stackArr: [],
        stackRefs: [],
        parentLog: variableLog,
        sourceCode
      });
    }
    console.debug("\n---event---");
    const eventLog = (0, import_logger.addLog)({
      parentLog: import_logger.ROOTLOG,
      log: { status: "event", child: [] }
    });
    return {
      CallExpression: (node) => {
        const parentLog = (0, import_logger.addLog)({
          parentLog: eventLog,
          log: {
            status: "CallExpression",
            child: []
          },
          node,
          sourceCode
        });
        console.debug("\n[CallExpression]", node.loc);
        const eventParamRefs = (0, import_getEventParamRefs.getEventParamRefs)({
          callExpression: node,
          globalScope
        });
        if (eventParamRefs.length === 0) {
          (0, import_logger.addLog)({
            log: { status: "getEventParamRefs", info: "no eventParamRefs" }
          });
          return console.debug("[exit] no eventParamRefs");
        }
        for (const eventParamRef of eventParamRefs) {
          console.debug(
            "=>",
            "eventParamRef",
            sourceCode.getText(eventParamRef.parent)
          );
          (0, import_checkSink.checkSink)({
            parentNode: eventParamRef.parent,
            report,
            globalScope,
            stackArr: [node],
            stackRefs: [],
            parentLog: (0, import_logger.addLog)({
              parentLog,
              log: {
                status: "eventParamRef",
                child: []
              },
              node: eventParamRef,
              sourceCode
            }),
            sourceCode
          });
        }
      },
      onCodePathEnd: (_, node) => {
        if (node.type === "Program" && process.env.DEBUG === "true") {
          console.debug("\n" + (0, import_logger.getLogJSON)());
        }
      }
    };
  }
};
module.exports = rule;
