from playwright.sync_api import sync_playwright
import base64,os
from PIL import Image
F='../node_modules/@fontsource/caveat/files/caveat-latin-%d-normal.woff2'
css=''.join("@font-face{font-family:Caveat;font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(w,base64.b64encode(open(F%w,'rb').read()).decode()) for w in(600,700))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':2520,'height':1620});g.goto('file://'+os.path.abspath('book/pages.html'));g.add_style_tag(content=css);g.evaluate("document.fonts.load('700 40px Caveat').then(()=>document.fonts.load('600 40px Caveat'))");g.wait_for_timeout(800);g.screenshot(path='book/pages.png')
i=Image.open('book/pages.png').convert('RGB');i.crop((0,0,1260,1620)).save('book/L.png');i.crop((1260,0,2520,1620)).save('book/R.png')
