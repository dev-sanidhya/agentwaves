const T=require('../mktest.js')(__dirname);const {ctx}=T;
const T1=[{id:'a',files:['x']},{id:'b',files:['y']},{id:'c',files:['z']}];
let p=ctx.plan(JSON.parse(JSON.stringify(T1)));
T.eq('independent tasks run in one wave',p.waves,[['a','b','c']]);T.eq('speedup 3x',p.speedup,3);
// file clash splits a wave
p=ctx.plan([{id:'a',files:['x']},{id:'b',files:['x']}]);
T.eq('same file means different waves',p.waves,[['a'],['b']]);T.eq('hot spot reported',p.hot,[{file:'x',tasks:2}]);
// dependencies
p=ctx.plan([{id:'a',files:['x']},{id:'b',files:['y'],deps:['a']},{id:'c',files:['z'],deps:['b']}]);
T.eq('a chain is sequential',p.waves,[['a'],['b'],['c']]);T.eq('chain speedup is 1x',p.speedup,1);
// diamond
p=ctx.plan([{id:'a',files:['1']},{id:'b',files:['2'],deps:['a']},{id:'c',files:['3'],deps:['a']},{id:'d',files:['4'],deps:['b','c']}]);
T.eq('diamond runs the middle in parallel',p.waves,[['a'],['b','c'],['d']]);
// cycles and unknown deps
p=ctx.plan([{id:'a',deps:['b']},{id:'b',deps:['a']}]);
T.eq('cycle yields no waves',p.waves,[]);T.truthy('cycle is described',p.problems[0].indexOf('Dependency cycle')===0);
p=ctx.plan([{id:'a',deps:['ghost']}]);
T.truthy('unknown dependency reported',p.problems[0].indexOf('"ghost"')>-1);T.eq('unknown dependency still plans',p.waves,[['a']]);
// the sample: schema -> api -> (ui-list | ui-detail, ui-nav clash on router) -> tests; docs free
p=ctx.plan(JSON.parse(ctx.SAMPLE_INPUTS[0]));
T.eq('sample wave 1 holds the two independent starters',p.waves[0].sort(),['docs','schema']);
T.eq('sample wave 2 is the api',p.waves[1],['api']);
T.truthy('router clash splits the screens',!(p.waves.some(w=>w.indexOf('ui-detail')>-1&&w.indexOf('ui-nav')>-1)));
T.truthy('ui-list shares a wave with one router task',p.waves.some(w=>w.indexOf('ui-list')>-1&&(w.indexOf('ui-detail')>-1||w.indexOf('ui-nav')>-1)));
T.eq('router.ts is the hot spot',p.hot[0].file,'ui/router.ts');
T.truthy('tests run after both screens',p.waves.findIndex(w=>w.indexOf('tests')>-1)>Math.max(p.waves.findIndex(w=>w.indexOf('ui-list')>-1),p.waves.findIndex(w=>w.indexOf('ui-detail')>-1)));
T.truthy('sample is faster than sequential',p.speedup>1.3);
// every task appears exactly once
T.eq('every task scheduled once',[].concat.apply([],p.waves).length,7);
// run output
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('four stats',out.stats.length,4);T.truthy('waves become items',out.items.filter(i=>i.title.indexOf('Wave')===0).length===p.waves.length);
T.truthy('hot spot item',out.items.some(i=>i.title.indexOf('hot spot')>-1));
T.truthy('cycle is an error item',ctx.run([JSON.stringify([{id:'a',deps:['b']},{id:'b',deps:['a']}])]).items[0].title==='Cannot plan');
T.truthy('bad json',ctx.run(['{x']).error.indexOf('valid JSON')>-1);T.truthy('empty list',ctx.run(['[]']).error.indexOf('non-empty')>-1);
T.done();
