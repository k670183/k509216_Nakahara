phantom.injectJs('module/xml2json.js');
const indirectSourceNameArray = [
  'jsDocumentCookie',
  'jsDocumentReferrer',
  'jsDOMWindowName',
  'JSStorage::nameGetter',
  'jsStoragePrototypeFunctionGetItem',
];

function lookupDangerDataFlow(taintedTrace) {
  const x2js = new X2JS();
  const jsResult = x2js.xml_str2json('<result>' + taintedTrace + '</result>');

  var sinks = new Array();
  var sources = new Array();
  var propagates = new Array();
  var tainted = 0;
  var danger_data_flows = new Array();

  for (var index in jsResult.result.trace) {
    var s = jsResult.result.trace[index];
    if (typeof s !== 'undefined') {
      if (s.action == 'source') sources.push(index);
      if (s.action == 'sink') sinks.push(index);
      if (s.action == 'propagate') propagates.push(index);
    }
  }
  for (var i = 0; i < sources.length; ++i) {
    var source = jsResult.result.trace[sources[i]];
    for (var j = 0; j < sinks.length; ++j) {
      var sink = jsResult.result.trace[sinks[j]];
      if (sink.taintedno == source.taintedno) {
        tainted = 1;
        var tmp = {};
        if (typeof source.storagekey == 'string') {
          tmp['source'] = {
            taintedno: source.taintedno,
            internalfunc: source.internalfunc,
            jsfunc: source.jsfunc,
            action: source.action,
            value: source.value['__cdata'],
            storagekey: source.storagekey,
          };
        } else {
          tmp['source'] = {
            taintedno: source.taintedno,
            internalfunc: source.internalfunc,
            jsfunc: source.jsfunc,
            action: source.action,
            value: source.value['__cdata'],
            storagekey: 'null',
          };
        }

        if (tmp['source']['internalfunc'] == 'JSLocation::toStringFunction') {
          tmp['source']['internalfunc'] = 'JSLocation';
          tmp['source']['jsfunc'] = 'location';
        }

        var p_count = 0;
        for (var k = 0; k < propagates.length; ++k) {
          var propagate = jsResult.result.trace[propagates[k]];
          if (propagate.taintedno == source.taintedno) {
            p_count += 1;
            tmp['propagate' + String(p_count)] = {
              taintedno: propagate.taintedno,
              internalfunc: propagate.internalfunc,
              jsfunc: propagate.jsfunc,
              action: propagate.action,
              value: propagate.value['__cdata'],
            };
          }
        }
        tmp['sink'] = {
          taintedno: sink.taintedno,
          internalfunc: sink.internalfunc,
          jsfunc: sink.jsfunc,
          action: sink.action,
          value: sink.value['__cdata'],
        };
        if (tmp['sink'].jsfunc == 'new Function()') {
          tmp['sink'].jsfunc = 'newFunction()';
        }
        danger_data_flows.push(tmp);
        tmp = {};
      }
    }
  }
  if (tainted == 1) {
    return danger_data_flows;
  }
  if (tainted == 0) {
    // console.log("===[DANGER DATA FLOW IS NOT FOUND]===");
    // console.log("[TRACE] " + taintedTrace);
    return [];
  }
}

function outputADangerDataFlow(flow) {
  console.log('[TAINT NUMBER] ' + flow['source'].taintedno);
  console.log(
    '[SOURCE] ' +
      flow['source'].internalfunc +
      ', ' +
      flow['source'].jsfunc +
      ' => ' +
      flow['source'].value
  );
  for (var j = 0; j < Object.keys(flow).length - 2; j++) {
    console.log(
      '[PROPAGATE] ' +
        flow['propagate' + String(j + 1)].internalfunc +
        ', ' +
        flow['propagate' + String(j + 1)].jsfunc +
        ' => ' +
        flow['propagate' + String(j + 1)].value
    );
  }
  console.log(
    '[SINK] ' +
      flow['sink'].internalfunc +
      ', ' +
      flow['sink'].jsfunc +
      ' => ' +
      flow['sink'].value
  );
  console.log('=================================');
}
