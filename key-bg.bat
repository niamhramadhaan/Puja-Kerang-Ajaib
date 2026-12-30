@echo off
rem Turns the magenta in bg\mid-raw.png and bg\front-raw.png into transparency (needs ffmpeg).
cd /d "%~dp0bg"
for %%n in (mid front) do if exist %%n-raw.png ffmpeg -v error -y -i %%n-raw.png -vf "format=gbrap,geq=r='clip((r(X,Y)-255*st(0,clip((min(r(X,Y),b(X,Y))-g(X,Y)-12)/200,0,1)))/max(1-ld(0),0.01),0,255)':g='clip(g(X,Y)/max(1-clip((min(r(X,Y),b(X,Y))-g(X,Y)-12)/200,0,1),0.01),0,255)':b='clip((b(X,Y)-255*st(0,clip((min(r(X,Y),b(X,Y))-g(X,Y)-12)/200,0,1)))/max(1-ld(0),0.01),0,255)':a='255*(1-clip((min(r(X,Y),b(X,Y))-g(X,Y)-12)/200,0,1))'" -frames:v 1 -update 1 %%n.png && echo %%n.png done
pause
