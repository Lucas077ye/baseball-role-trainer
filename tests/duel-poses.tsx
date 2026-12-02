import {renderToStaticMarkup} from 'react-dom/server';
import {writeFileSync,mkdirSync} from 'node:fs';
import {Scene} from '../src/duel/Scene';
import * as M from '../src/duel/model';
const frames=[['pitch','windup',.1],['pitch','windup',.4],['pitch','flight',0],['pitch','flight',.3],['bat','flight',.90],['bat','flight',.99],['bat','feedback',.02],['bat','feedback',.25]] as const;
mkdirSync('tests/browser-artifacts',{recursive:true});
writeFileSync('tests/browser-artifacts/poses.html','<body style="margin:0;background:#12251e;color:white;display:grid;grid-template-columns:500px 500px">'+frames.map(([mode,phase,age])=>{const g=M.create(mode);g.phase=phase;g.age=age;g.swingAt=mode==='bat'?1.05:null;g.actual={x:0,y:0};g.resolvedAt=1.05;if(phase==='feedback')g.result=M.evaluate(g);return '<div><div>'+mode+' '+phase+' '+age+'</div>'+renderToStaticMarkup(<svg width="500" height="250" viewBox="0 0 1000 500"><Scene g={g}/></svg>)+'</div>';}).join('')+'</body>');
