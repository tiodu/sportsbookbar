import sys,numpy as np
from PIL import Image
def box(a,r,dy,dx):
    c=np.pad(a.cumsum(0).cumsum(1),((1,0),(1,0),(0,0)));H,W=a.shape[:2]
    y=np.arange(H);x=np.arange(W);y0=np.clip(y+(dy-1)*r//1*(dy==0),0,H);y0=np.clip(y-(r if dy==0 else 0),0,H);y1=np.clip(y+(r if dy==1 else 0)+1,0,H);x0=np.clip(x-(r if dx==0 else 0),0,W);x1=np.clip(x+(r if dx==1 else 0)+1,0,W)
    n=((y1-y0)[:,None]*(x1-x0)[None])[...,None];return (c[y1][:,x1]-c[y0][:,x1]-c[y1][:,x0]+c[y0][:,x0])/n
def kuwa(a,r):
    L=a.mean(2,keepdims=True);best=None
    for dy in(0,1):
        for dx in(0,1):
            m=box(a,r,dy,dx);l=box(L,r,dy,dx);v=box(L*L,r,dy,dx)-l*l
            if best is None:best,bv=m,v
            else:k=v<bv;best=np.where(k,m,best);bv=np.where(k,v,bv)
    return best
r=int(sys.argv[1])
for f in sys.argv[2:]:
    a=np.asarray(Image.open(f+'.png').convert('RGB'),float)/255;p=kuwa(a,r);p=.72*p+.28*kuwa(a,max(1,r//2))
    rg=np.random.default_rng(4);H,W=p.shape[:2];g=np.asarray(Image.fromarray((rg.random((H//2+1,W//9+1))*255).astype('uint8')).resize((W,H),3),float)/255-.5
    p=np.clip(p*(1+.07*g[...,None]),0,1);Image.fromarray((p*255).astype('uint8')).save(f+'_p.png')
