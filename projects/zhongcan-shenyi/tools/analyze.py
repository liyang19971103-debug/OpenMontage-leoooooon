import sys, numpy as np, librosa
y, sr = librosa.load(sys.argv[1], sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time', start_bpm=120)
print("tempo", tempo, "nbeats", len(beats), "first", beats[:6])
ib = np.diff(beats); print("ibi median", np.median(ib), "std", ib.std())
rms = librosa.feature.rms(y=y, hop_length=512)[0]; t = librosa.times_like(rms, sr=sr, hop_length=512)
for s in range(0, int(t[-1])+1, 2):
    m = rms[(t>=s)&(t<s+2)].mean()
    print(f"{s:3d}s {20*np.log10(m+1e-9):6.1f} dB " + "#"*int(max(0,(20*np.log10(m+1e-9)+40))))
on = librosa.onset.onset_strength(y=y, sr=sr)
print("first onset peaks", librosa.onset.onset_detect(onset_envelope=on, sr=sr, units='time')[:8])
