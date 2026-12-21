# CAMERA MOTION OF A REFERENCE VIDEO (2026-12-21, RICK_CAMERA_PIRATE.md): per frame pan, tilt, zoom, roll from phase correlation on 15 patches (numpy + ffmpeg only).
# python3 cam_flow_pirate.py <video.mp4> [out.json]   rows: [frame, pan px, tilt px, scale-1, roll rad, patches used, mean pixel change] at 180x320
import numpy as np, subprocess, sys, json
src=sys.argv[1]; W,H=180,320
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32); n=len(F)
win=np.outer(np.hanning(64),np.hanning(64))
def pc(a,b):
    A=np.fft.fft2((a-a.mean())*win); B=np.fft.fft2((b-b.mean())*win); R=A*np.conj(B); R/=np.abs(R)+1e-9
    r=np.fft.ifft2(R).real; i=np.unravel_index(np.argmax(r),r.shape); pk=r[i]
    dy,dx=[(v if v<32 else v-64) for v in i]
    # subpixel
    def sp(c,m,p): d=(m-2*c+p); return 0 if abs(d)<1e-9 else .5*(m-p)/d
    y,x=i; dy+=sp(r[y,x],r[(y-1)%64,x],r[(y+1)%64,x]); dx+=sp(r[y,x],r[y,(x-1)%64],r[y,(x+1)%64]); return dx,dy,pk
# grid of 3x4 patches (64x64) centres
cs=[(x,y) for y in (40,105,170,235,280) for x in (34,90,146)]
out=[]
for k in range(1,n):
    a,b=F[k-1],F[k]; P=[];M=[]
    for (cx,cy) in cs:
        y0=max(0,min(H-64,cy-32)); x0=max(0,min(W-64,cx-32))
        dx,dy,pk=pc(b[y0:y0+64,x0:x0+64],a[y0:y0+64,x0:x0+64])
        if pk>.08: P.append((x0+32-W/2,y0+32-H/2)); M.append((dx,dy))
    if len(P)<5: out.append([k,None,None,None,None,len(P),float(np.abs(a-b).mean())]); continue
    P=np.array(P);M=np.array(M)
    # similarity fit: u = tx + s*x - r*y ; v = ty + r*x + s*y
    A=[];bb=[]
    for (x,y),(u,v) in zip(P,M): A+= [[1,0,x,-y],[0,1,y,x]]; bb+=[u,v]
    sol,res,_,_=np.linalg.lstsq(np.array(A),np.array(bb),rcond=None)
    out.append([k]+[float(v) for v in sol]+[len(P),float(np.abs(a-b).mean())])
json.dump(out,open(sys.argv[2] if len(sys.argv)>2 else 'cam_flow.json','w'))
print(n,'frames')
