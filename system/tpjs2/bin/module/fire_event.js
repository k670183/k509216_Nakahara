function fire_event(allobj) {
  const event_handler_array = [
    'onblur',
    'onfocus',
    'onchange',
    'onselect',
    'onselectstart',
    'onsubmit',
    'onreset',
    'onabort',
    'onerror',
    'onload',
    'onunload',
    'onclick',
    'ondblclick',
    'onkeypress',
    'onkeydown',
    'onkeyup',
    'onmouseout',
    'onmouseover',
    'onmousedown',
    'onmouseup',
    'onmousemove',
    'ondragdrop',
  ];
  for (var i = 0; i < allobj.length; i++) {
    const element = allobj[i];
    for (var j = 0; j < event_handler_array.length; j++) {
      if (element[event_handler_array[j]] != null) {
        eval('element.' + event_handler_array[j] + '()');
      }
    }
  }
}
