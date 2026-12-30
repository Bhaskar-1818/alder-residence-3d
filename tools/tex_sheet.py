import os, glob
from PIL import Image, ImageDraw
root = r"C:\Users\dwada\Documents\Default Project\alder-residence-3d\public\assets\textures"
ids = sorted(d for d in os.listdir(root) if os.path.isdir(os.path.join(root,d)))
ims=[]
for i in ids:
    diffs = glob.glob(os.path.join(root,i,"*_diff_*")) + glob.glob(os.path.join(root,i,"*diff*.jpg")) + glob.glob(os.path.join(root,i,"*diff*.png"))
    if not diffs:
        print("no diff", i, os.listdir(os.path.join(root,i))[:4]); continue
    try:
        im = Image.open(diffs[0]).convert("RGB").resize((220,220))
        ims.append((i, im))
    except Exception as e:
        print("bad", i, e)
cols=5; rows=(len(ims)+cols-1)//cols
sheet = Image.new("RGB",(cols*220, rows*240),(15,15,15)); d=ImageDraw.Draw(sheet)
for k,(i,im) in enumerate(ims):
    x=(k%cols)*220; y=(k//cols)*240
    sheet.paste(im,(x,y)); d.text((x+4,y+223), i, fill=(255,255,255))
sheet.save(r"C:\Users\dwada\Documents\Default Project\alder-residence-3d\public\assets\textures\_contact_sheet.jpg", quality=88)
print("ok", len(ims))
