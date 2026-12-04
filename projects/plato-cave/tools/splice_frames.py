# Replace frames of a rendered mp4 with clean renderStill PNGs (Cave_NNNN.png) — used to repair
# headless-Chrome capture glitches. usage: python tools/splice_frames.py in.mp4 out.mp4 <png_dir>
import subprocess,sys,os,numpy as np
from PIL import Image
src,dst,fixdir=sys.argv[1:4]
W,H=1080,1920; N=W*H*3
fix={int(f[5:9]):os.path.join(fixdir,f) for f in os.listdir(fixdir) if f.endswith('.png')}
dec=subprocess.Popen(['ffmpeg','-loglevel','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-i',src,'-map','0:v','-map','1:a','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',dst],stdin=subprocess.PIPE)
i=0;r=0
while True:
    b=dec.stdout.read(N)
    if len(b)<N: break
    if i in fix:
        b=np.asarray(Image.open(fix[i]).convert('RGB').resize((W,H))).tobytes(); r+=1
    enc.stdin.write(b); i+=1
enc.stdin.close(); enc.wait(); print('frames',i,'replaced',r)
