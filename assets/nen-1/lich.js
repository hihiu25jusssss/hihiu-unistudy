/* Lịch ôn thẻ dùng chung cho 12 môn: FSRS-6 với bộ tham số mặc định.
   Mỗi thẻ giữ cả trường cũ của môn (để bản cũ và tệp sao lưu cũ vẫn đọc được) lẫn 3 trường FSRS:
     s = độ bền trí nhớ (ngày), f = độ khó 1..10, l = ngày ôn gần nhất (số ngày từ 1970), n = số lần quên.
   Thẻ cũ chưa có s/f/l được quy đổi từ khoảng cách và hệ số dễ đang có, không mất lịch.
   Mức: 0 Quên, 1 Khó, 2 Nhớ, 3 Dễ. */
window.LICH = (function () {
  'use strict';
  var W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  var DECAY = -W[20], FACTOR = Math.pow(0.9, 1 / DECAY) - 1, MAX = 365;
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function day(n) { var d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5) + (n || 0); }
  function iso(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function num(s) { return Math.round(Date.parse(s + 'T00:00:00Z') / 864e5); }
  function json(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  /* xác suất còn nhớ sau t ngày */
  function recall(t, s) { return Math.pow(1 + FACTOR * Math.max(0, t) / s, DECAY); }
  function d0(g) { return W[4] - Math.exp(W[5] * (g - 1)) + 1; }
  function step(o, g, t) { /* g: 1..4 */
    if (!o) return { s: W[g - 1], f: clamp(d0(g), 1, 10) };
    var r = recall(t, o.s), s, x = o.f - W[6] * (g - 3) * (10 - o.f) / 9, f = clamp(W[7] * d0(4) + (1 - W[7]) * x, 1, 10);
    if (t < 1) { x = Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(o.s, -W[19]); s = o.s * (g >= 2 ? Math.max(1, x) : x); }
    else if (g === 1) s = Math.min(o.s / Math.exp(W[17] * W[18]), W[11] * Math.pow(o.f, -W[12]) * (Math.pow(o.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
    else s = o.s * (1 + Math.exp(W[8]) * (11 - o.f) * Math.pow(o.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
    return { s: clamp(s, 0.01, 36500), f: f };
  }
  function keep() { var r = +json('hub_cfg_v1').r; return r >= 0.8 && r <= 0.97 ? r : 0.9; }
  function gap(s, r) { return clamp(Math.round(s / FACTOR * (Math.pow(r || 0.9, 1 / DECAY) - 1)), 1, MAX); }
  /* cũ: {iv: khoảng cách đang có, due: ngày đến hạn, e: hệ số dễ 1.4..} */
  function legacy(iv, due, e) { iv = Math.max(0.5, +iv || 0.5); return { s: iv, f: clamp(5 + ((e || 2.4) - 2.4) * -4, 1, 10), l: due - Math.round(iv), n: 0 }; }
  /* trả về 4 lựa chọn cho một thẻ; o = null nếu thẻ mới. code: mã môn, để không xếp lịch vượt ngày thi */
  function all(o, code) {
    var t = day(), r = keep(), R = [1, 2, 3, 4].map(function (g) { var x = step(o && o.s ? o : null, g, o && o.s ? t - o.l : 0); return { s: +x.s.toFixed(3), f: +x.f.toFixed(3), l: t, n: (o && o.n || 0) + (g === 1 && o ? 1 : 0), i: g === 1 ? 0 : gap(x.s, r) }; });
    R[1].i = Math.min(R[1].i, R[2].i); R[2].i = Math.max(R[2].i, R[1].i + 1); R[3].i = Math.max(R[3].i, R[2].i + 1);
    var ex = code && (((json('hub_plan_v1').cfg || {}).c || {})[code] || {}).exam, left = ex ? num(ex) - 1 - t : 0;
    if (left > 0) R.forEach(function (x) { if (x.i > left) x.i = left; });
    return R;
  }
  function label(x) { return x.i < 1 ? 'lát nữa' : x.i < 31 ? x.i + ' ngày' : x.i < 365 ? Math.round(x.i / 30.4) + ' tháng' : '1 năm'; }

  /* ---- đọc và ghi lịch theo cách lưu của từng nhóm môn ---- */
  var IV = [1, 3, 7, 16, 35, 90], GAP = [1, 3, 7, 16, 35, 90];
  var K = {
    /* Toán: {lv, due:'yyyy-mm-dd'} */
    m: { get: function (v) { return !v ? null : v.s ? v : legacy(v.lv ? IV[Math.min(v.lv, 6) - 1] : 1, num(v.due)); },
      set: function (v, x) { var i = Math.max(1, x.i), lv = 0; if (x.i) { lv = 1; while (lv < 6 && IV[lv] <= i) lv++; } return { lv: lv, due: iso(day(i)), s: x.s, f: x.f, l: x.l, n: x.n }; }, due: function (v) { return num(v.due); } },
    /* Vật lí: {b: hộp -1..5, d: ngày} */
    p: { get: function (v) { return !v || v.b === undefined ? null : v.s ? v : v.b < 0 ? null : legacy(GAP[v.b], v.d); },
      set: function (v, x) { var i = Math.max(1, x.i), b = -1; if (x.i) { b = 0; while (b < 5 && GAP[b + 1] <= i) b++; } return { b: b, d: day(i), s: x.s, f: x.f, l: x.l, n: x.n }; }, due: function (v) { return v.d; } },
    /* Tin học, Triết, Chuyên ngành: {i: khoảng cách, e: hệ số dễ, d: ngày} */
    h: { get: function (v) { return !v ? null : v.s ? v : legacy(v.i, v.d, v.e); },
      set: function (v, x) { return { i: x.i, e: +(2.4 + (5 - x.f) / 10).toFixed(2), d: day(x.i), s: x.s, f: x.f, l: x.l, n: x.n }; }, due: function (v) { return v.d; } }
  };
  function plan(kind, v, code) { return all(K[kind].get(v), code).map(function (x) { return { v: K[kind].set(v, x), i: x.i, t: label(x) }; }); }
  return { plan: plan, recall: recall, step: step, legacy: legacy, day: day, iso: iso, num: num, due: function (k, v) { return K[k].due(v); }, mem: function (k, v) { return K[k].get(v); }, keep: keep, gap: gap };
})();
