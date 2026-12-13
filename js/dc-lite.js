/*
 * dc-lite.js – Kosmetikstudio Nela
 * Mala skripta koja pokreće stranice:
 *  - bira desktop ili mobilnu verziju prema širini ekrana,
 *  - popunjava {{ … }} vrednosti iz renderVals(),
 *  - prikazuje/sakriva <sc-if> blokove,
 *  - povezuje klikove (onClick).
 */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;

  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
  }
  DCLogic.prototype.setState = function (patch) {
    if (typeof patch === 'function') patch = patch(this.state, this.props);
    if (patch) Object.assign(this.state, patch);
    if (this.__schedule) this.__schedule();
  };
  window.DCLogic = DCLogic;

  function valueOf(expr, vals) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return +expr;
    return vals[expr];
  }
  function fill(tpl, vals) {
    return tpl.replace(HOLE, function (_, e) {
      var v = valueOf(e, vals);
      return v === null || v === undefined ? '' : String(v);
    });
  }

  function compile(node, list, getVals) {
    var child = node.firstChild;
    while (child) {
      var next = child.nextSibling;
      if (child.nodeType === 3) {
        if (child.nodeValue.indexOf('{{') !== -1) list.push({ t: 'text', n: child, tpl: child.nodeValue, last: null });
      } else if (child.nodeType === 1) {
        var tag = child.tagName.toLowerCase();
        if (tag === 'sc-if') {
          var expr = (child.getAttribute('value') || '').replace(HOLE, '$1');
          var anchor = document.createComment('if');
          var nodes = Array.prototype.slice.call(child.childNodes);
          var frag = document.createDocumentFragment();
          nodes.forEach(function (n) { frag.appendChild(n); });
          var inner = [];
          compile(frag, inner, getVals);
          child.parentNode.replaceChild(anchor, child);
          list.push({ t: 'if', anchor: anchor, nodes: nodes, expr: expr, inner: inner, on: false });
        } else if (tag !== 'script' && tag !== 'style') {
          Array.prototype.slice.call(child.attributes).forEach(function (a) {
            var name = a.name.toLowerCase();
            if (name === 'hint-placeholder-val') { child.removeAttribute(a.name); return; }
            if (name.indexOf('on') === 0 && a.value.indexOf('{{') !== -1) {
              var key = a.value.replace(HOLE, '$1').trim();
              child.removeAttribute(a.name);
              child.addEventListener(name.slice(2), function (ev) {
                var f = getVals()[key];
                if (typeof f === 'function') f(ev);
              });
              return;
            }
            if (a.value.indexOf('{{') !== -1) list.push({ t: 'attr', el: child, name: a.name, tpl: a.value, last: null });
          });
          compile(child, list, getVals);
        }
      }
      child = next;
    }
  }

  function apply(list, vals) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.t === 'text') {
        var tv = fill(b.tpl, vals);
        if (tv !== b.last) { b.n.nodeValue = tv; b.last = tv; }
      } else if (b.t === 'attr') {
        var av = fill(b.tpl, vals);
        if (av !== b.last) { b.el.setAttribute(b.name, av); b.last = av; }
      } else {
        var show = !!valueOf(b.expr, vals);
        if (show) apply(b.inner, vals);
        if (show && !b.on) {
          var ref = b.anchor;
          b.nodes.forEach(function (n) { ref.parentNode.insertBefore(n, ref.nextSibling); ref = n; });
          b.on = true;
        } else if (!show && b.on) {
          b.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
          b.on = false;
        }
      }
    }
  }

  function mount(root, tplId, Component, props) {
    var tpl = document.getElementById(tplId);
    var comp = new Component(props || {});
    var vals = {};
    var alive = true;
    var getVals = function () { return vals; };
    var frag = document.importNode(tpl.content, true);
    var list = [];
    compile(frag, list, getVals);
    var pending = false;
    comp.__schedule = function () {
      if (pending || !alive) return;
      pending = true;
      Promise.resolve().then(function () {
        pending = false;
        if (!alive) return;
        vals = comp.renderVals() || {};
        apply(list, vals);
      });
    };
    vals = comp.renderVals() || {};
    apply(list, vals);
    root.appendChild(frag);
    Array.prototype.forEach.call(root.querySelectorAll('video'), function (v) {
      if (v.hasAttribute('muted')) v.muted = true;
      if (v.hasAttribute('autoplay')) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    });
    if (typeof comp.componentDidMount === 'function') comp.componentDidMount();
    return function unmount() {
      alive = false;
      if (typeof comp.componentWillUnmount === 'function') comp.componentWillUnmount();
      while (root.firstChild) root.removeChild(root.firstChild);
    };
  }

  // views: [{ media: '(max-width: 767px)', tpl: 'dc-mobile', component: C, props: {} }, { tpl: 'dc-desktop', ... }]
  function responsive(views) {
    var root = document.getElementById('dc-root');
    var current = null, unmount = null;
    var mqls = views.map(function (v) { return v.media ? window.matchMedia(v.media) : null; });
    function pick() {
      for (var i = 0; i < views.length; i++) if (!mqls[i] || mqls[i].matches) return views[i];
      return views[views.length - 1];
    }
    function fit() {
      // Desktop-Layout ist 1440 px breit: auf schmaleren Bildschirmen proportional verkleinern
      var z = 1;
      if (current && current.width) {
        var w = document.documentElement.clientWidth;
        z = w < current.width ? w / current.width : 1;
        root.style.zoom = z < 1 ? String(z) : '';
      } else {
        root.style.zoom = '';
      }
      // Sichtbare Bildschirmhöhe (in Layout-Pixeln) für die Hero-Höhe: --nela-vh
      document.documentElement.style.setProperty('--nela-vh', (window.innerHeight / z) + 'px');
    }
    function render(first) {
      var v = pick();
      if (v === current) { fit(); return; }
      var y = window.scrollY;
      if (unmount) unmount();
      current = v;
      fit();
      unmount = mount(root, v.tpl, v.component, v.props);
      if (first && location.hash) {
        var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) target.scrollIntoView();
      } else if (!first) {
        window.scrollTo(0, y);
      }
    }
    mqls.forEach(function (m) {
      if (!m) return;
      if (m.addEventListener) m.addEventListener('change', function () { render(false); });
      else if (m.addListener) m.addListener(function () { render(false); });
    });
    window.addEventListener('resize', fit);
    window.addEventListener('pagehide', function () { if (unmount) { unmount(); unmount = null; current = null; } });
    window.addEventListener('pageshow', function (e) { if (e.persisted && !current) render(true); });
    render(true);
  }

  window.DC = { responsive: responsive };
})();
