import json,sys,os,statistics as st
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
def loss(seed):
    r=json.load(open(f'{WORK}/spread{seed}.res.json')); meta=json.load(open(f'{WORK}/spread{seed}.meta.json'))
    out={}
    for b,s in meta.items():
        base=r[f'{b}|base']['dps']; row={}
        for k,v in r.items():
            if k.startswith(b+'|') and not k.endswith('|base') and 'dps' in v: row[k.split('|')[1]]=(v['dps']/base-1)*100
        out[b]=(s,base,row)
    return out
if __name__=='__main__':
    for seed in sys.argv[1:]:
        o=loss(seed)
        for kind,pre in (('feral','f'),('balance','b')):
            rows=[v for k,v in o.items() if k.startswith(pre)]
            print(f'seed {seed} {kind}: {len(rows)} builds')
            for var in sorted({x for v in rows for x in v[2]}):
                xs=[v[2][var] for v in rows if var in v[2]]
                print(f'  {var:28s} mean {st.mean(xs):+6.2f}%  worst {min(xs):+6.2f}%  n<-1%: {sum(1 for x in xs if x<-1)}  n<-0.4%: {sum(1 for x in xs if x<-0.4)}')
