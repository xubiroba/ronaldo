n=goodbye-twice
.venv/Scripts/python -I projects/$n/make_story.py && npx tsx scripts/build-video.ts projects/$n >/dev/null && npx tsx scripts/storyboard.ts projects/$n || exit 1
rm -rf out/${n}_b_* out/${n}_board; mkdir -p out/${n}_board
for r in 0-16 17-33 34-50 51-67 68-84; do npx remotion render src/index.ts Final out/${n}_b_$r --props=projects/$n/storyboard.json --sequence --image-format=jpeg --gl=angle --concurrency=1 --timeout=180000 --frames=$r 2>&1 | grep -E "error occurred|Error " | head -3; done
for f in out/${n}_b_*/*.jpeg; do i=${f##*-}; i=${i%.jpeg}; cp $f out/${n}_board/element-$(printf %03d $((10#$i))).jpeg; done
.venv/Scripts/python scripts/board_sheet.py projects/$n out/${n}_board out/${n}_storyboard.jpg && .venv/Scripts/python scripts/qa_score.py frames out/${n}_board lab/target/profile.json
.venv/Scripts/python -c "
import cv2,numpy as np
ids=[15,16,17,18,36,37,38,40,39,54,66,68,71,72,73,83]
im=[cv2.resize(cv2.imread(f'out/goodbye-twice_board/element-{i-1:03d}.jpeg'),(270,480)) for i in ids]
cv2.imwrite('out/check.jpg',np.vstack([np.hstack(im[k:k+4]) for k in range(0,16,4)]))
"
