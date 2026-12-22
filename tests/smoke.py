"""Run from any folder after installing Python Playwright and Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL'))
    for file in ['index.html', 'downloads/Shanhai-offline.html']:
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto((root / file).as_uri())
        assert page.evaluate('N === 2048 && h.length === N*N && !!sprite("人")')
        assert page.evaluate("""() => {
          function test(gap,step,type='人',occupied=false,full=false){
            h.fill(-3);for(let r=200;r<260;r++)h.fill(2,r*N+200,r*N+260);objects={};nations={}
            const start=idx(230,230),end=start+(gap+1)*step
            for(let d=1;d<=gap;d++){
              const water=start+step*d
              for(let q=0;q<N;q++) h[Math.abs(step)===1?idx(water%N,q):idx(q,F(water/N))]=-3
            }
            objects[start]=type
            if(occupied)objects[end]='松树'
            shore=true;recount()
            const dest=islands[zone[end]]
            if(full)dest.used[2]=dest.max[2]
            const before=dest.used[2]
            const moved=crossWater(start,step)
            if(moved)return objects[end]==='人'&&!objects[start]&&h[start+step]<1&&dest.used[2]===before+1
            if(objects[start]!==type||occupied&&objects[end]!=='松树')throw Error('lost object')
            return false
          }
          for(const d of [1,-1,N,-N]){
            if(!test(1,d)||!test(2,d)||test(3,d)||test(2,d,'精灵')||
               test(2,d,'人',true)||!test(1,d,'人',false,true))return false
          }
          h.fill(2);objects={[N-1]:'人'};h[N]=0
          return !crossWater(N-1,1)
        }""")
        page.evaluate('init()')
        page.wait_for_timeout(400)
        assert not errors, errors
        print(file,'OK')
        page.close()
    browser.close()
