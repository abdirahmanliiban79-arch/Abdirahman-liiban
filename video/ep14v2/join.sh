cd "$(dirname "$0")/build"; for i in 0 1 2 3; do echo "file part$i.mp4"; done > l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -i final.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../../out/ep14v2.mp4
