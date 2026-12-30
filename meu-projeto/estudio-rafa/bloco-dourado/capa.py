from PIL import Image, ImageDraw, ImageFont, ImageEnhance
f=int(20.9*24)
im=Image.open(f'fr/f_{f:04d}.png').convert('RGB').resize((1080,1920),Image.LANCZOS)
im=ImageEnhance.Color(im).enhance(1.25)
d=ImageDraw.Draw(im)
F='/usr/share/fonts/opentype/inter/Inter-Black.otf'
def line(t,y,sz,col):
    fn=ImageFont.truetype(F,sz); w=d.textlength(t,font=fn)
    d.text(((1080-w)/2,y),t,font=fn,fill=col,stroke_width=14,stroke_fill='black')
line('NUNCA QUEBRE',115,118,'white')
line('O BLOCO',260,150,'white')
line('DOURADO',430,170,'#ffd21a')
line('😱',0,1,'white') if False else None
im.save('out/capa.jpg',quality=92)
