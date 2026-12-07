const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = vm.createContext({ console, Intl, Date, Map, Set, document: { addEventListener() {} } });
vm.runInContext(fs.readFileSync('app.js', 'utf8'), context);
const run = code => vm.runInContext(code, context);
run(`items = parseSheetScheduleRows([
  ['今天是否有運動'], ['在日期旁選休息'],
  ['2026/12/8','週二','拉日','主課表 1','划船']
]);`);
assert.equal(run('items.length'), 1);
assert.equal(run('getAllDaysMeta().length'), 1);
const original = run('JSON.stringify(build28ColRows([items[0]])[1])');
run(`items.push(parseSheetScheduleRows([['2026/12/8','週二','拉日','每日運動狀態','休息','時間 / 距離']])[0]);`);
assert.equal(run(`getDayMode('2026/12/08')`), '休息');
assert.equal(run(`getDayStats('2026/12/08').validCount`), 1);
assert.equal(run('build28ColRows([items[1]])[1].length'), 28);
run('items = parseSheetScheduleRows(build28ColRows(items).slice(1));');
assert.equal(run(`getDayMode('2026/12/08')`), '休息');
run(`items[1].name = '有運動';`);
assert.equal(run(`getDayMode('2026/12/08')`), '有運動');
assert.equal(run('JSON.stringify(build28ColRows([items[0]])[1])'), original);
assert.equal(run(`getDayMode('2026/12/9')`), '有運動');
console.log('PASS: invalid dates, rest state, stats, cloud roundtrip, restore, record preservation, date isolation');

