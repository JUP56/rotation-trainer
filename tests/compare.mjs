import fs from 'fs';
const [a,b]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f)));
let bad=0;
for(const s in a)for(const k in a[s]){const x=a[s][k],y=b[s]?.[k];if(x!==y){bad++;if(bad<=6){let i=0;while(x&&y&&x[i]===y[i])i++;console.log(s,k,'\n A:',x?.slice(Math.max(0,i-150),i+150),'\n B:',y?.slice(Math.max(0,i-150),i+150))}}}
console.log(bad ? `${bad} snapshots differ` : 'All snapshots match.');
process.exit(bad ? 1 : 0);
