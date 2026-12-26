import random,statistics as st
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, matplotlib.patheffects as pe
D=[(0,1),(1,0),(0,-1),(-1,0)]
def nb(c,n):
    for d in D:
        q=(c[0]+d[0],c[1]+d[1])
        if 0<=q[0]<n and 0<=q[1]<n: yield q
def route(n,r):
    s=(n//2,0);g=(n//2,n//2);par={s:None};S=[s]
    while S:
        c=S[-1];o=[q for q in nb(c,n) if q not in par and c!=g]
        if o: q=r.choice(o);par[q]=c;S.append(q)
        else: S.pop()
    p=[g]
    while par[p[-1]]: p.append(par[p[-1]])
    return p[::-1]
def make(N,n,r):
    p=route(n,r);P=set(p);L=len(p)
    if L<N*2.5 or not .28<=L/n/n<=.55: return
    links=set();seen=set(P);rooms=[];roots=[]
    gap=(L-2)/N;last=-9
    for k in range(N):
        t=1+(k+.5)*gap;best=None
        for i in range(1,L-1):
            f=[q for q in nb(p[i],n) if q not in seen]
            if len(f)==2 and i-last>=2 and abs(i-t)<=gap*.95 and (best is None or abs(i-t)<abs(best[0]-t)): best=(i,f)
        if not best: return
        last=best[0];rooms.append(p[last])
        for q in best[1]: seen.add(q);links.add(frozenset((p[last],q)));roots.append([q])
    # grow every wrong path, taking turns, so none is tiny
    act=roots
    while act:
        for S in act[:]:
            for _ in range(2):
                while S:
                    o=[q for q in nb(S[-1],n) if q not in seen]
                    if o: break
                    S.pop()
                if not S: act.remove(S);break
                q=r.choice(o);seen.add(q);links.add(frozenset((S[-1],q)));S.append(q)
    fill=len(seen)/n/n
    if fill<.93: return
    for a,b in zip(p,p[1:]): links.add(frozenset((a,b)))
    bends=sum((p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])!=(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]) for i in range(1,L-1))
    quad=[sum((x>=n/2)==a and (y>=n/2)==b for x,y in p)/L for a in(0,1) for b in(0,1)]
    return dict(n=n,N=N,p=p,rooms=rooms,links=links,seen=seen,fill=fill,bends=bends,cov=L/n/n,score=min(quad)*4+fill)
def draw(ax,m):
    n=m['n'];ink='#3b2616';ax.set_facecolor('#f0dfb8');w=max(1.6,34/n)
    for x in range(n):
        for y in range(n):
            if (x,y) not in m['seen']: ax.add_patch(plt.Rectangle((x,y),1,1,color='#cdb382',lw=0))
            for dx,dy,X,Y in((1,0,(x+1,x+1),(y,y+1)),(0,1,(x,x+1),(y+1,y+1))):
                q=(x+dx,y+dy)
                if q[0]<n and q[1]<n and frozenset(((x,y),q)) not in m['links']: ax.plot(X,Y,color=ink,lw=w,solid_capstyle='round')
    e=n//2
    for X,Y in(((0,0),(0,n)),((n,n),(0,n)),((0,n),(n,n)),((0,e),(0,0)),((e+1,n),(0,0))): ax.plot(X,Y,color=ink,lw=w*1.5,solid_capstyle='round')
    px=[a+.5 for a,b in m['p']];py=[b+.5 for a,b in m['p']]
    ax.plot([e+.5]+px,[-.4]+py,color='#d99a13',lw=w*1.7,solid_joinstyle='round')
    ax.scatter([a+.5 for a,b in m['rooms']],[b+.5 for a,b in m['rooms']],s=(150/n)**2*.55,color='#b3261e',edgecolor='#f0dfb8',zorder=5)
    ax.scatter([e+.5],[e+.5],marker='*',s=(150/n)**2*4,color='#ffcf33',edgecolor=ink,lw=1.5,zorder=6)
    ax.set_xlim(-.6,n+.6);ax.set_ylim(-.6,n+.6);ax.set_aspect('equal');ax.set_xticks([]);ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
if __name__=="__main__":
    fig,A=plt.subplots(2,2,figsize=(12,12.8),facecolor='#f0dfb8')
    for ax,(N,n) in zip(A.flat,[(8,9),(15,13),(20,15),(30,19)]):
        r=random.Random(7);ms=[];T=0
        while T<60000 and len(ms)<40:
            T+=1;m=make(N,n,r)
            if m: ms.append(m)
        print(N,n,'ok',len(ms),'of',T,flush=True)
        if not ms: continue
        f=lambda k:round(st.mean(m[k] for m in ms),2)
        b=max(ms,key=lambda m:m['score'])
        print('  mean steps',st.mean(len(m['p']) for m in ms),'bends',f('bends'),'cov',f('cov'),'fill',f('fill'),'| shown steps',len(b['p']),'bends',b['bends'],'cov',round(b['cov'],2))
        assert len(b['rooms'])==N
        draw(ax,b);ax.set_title(f'{N} choices',fontsize=24,color='#3b2616',fontweight='bold')
    plt.tight_layout();plt.savefig('labyrinth_maps.png',dpi=110)
