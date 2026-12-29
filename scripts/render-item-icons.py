#!/usr/bin/env python3
"""Original hand-authored raster game icons. Re-run to reproduce the individual PNGs."""
from PIL import Image, ImageDraw
from pathlib import Path
import math, random, json, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/sprites/items/icons-r03231'; OUT.mkdir(parents=True,exist_ok=True)
N=96; S=3; O='#34271e'; LIGHT='#e4cf9a'; RNG=random.Random(23)
class Art:
 def __init__(self):self.im=Image.new('RGBA',(N*S,N*S));self.d=ImageDraw.Draw(self.im)
 def p(self,pts,fill,outline=O,w=1.5):
  q=[(round(x*S),round(y*S)) for x,y in pts];self.d.polygon(q,fill=fill)
  if outline:self.d.line(q+[q[0]],fill=outline,width=max(1,round(w*S)),joint='curve')
 def l(self,pts,fill,w=2):self.d.line([(round(x*S),round(y*S)) for x,y in pts],fill=fill,width=max(1,round(w*S)),joint='curve')
 def e(self,b,fill,outline=O,w=1.5):self.d.ellipse(tuple(round(x*S) for x in b),fill=fill,outline=outline,width=max(1,round(w*S)))
 def r(self,b,fill,outline=O,w=1.5,rad=3):self.d.rounded_rectangle(tuple(round(x*S) for x in b),radius=round(rad*S),fill=fill,outline=outline,width=max(1,round(w*S)))
 def arc(self,b,a,z,fill,w=2):self.d.arc(tuple(round(x*S) for x in b),a,z,fill=fill,width=round(w*S))
 def shadow(self,x=48,y=80,rx=29):self.e((x-rx,y-4,x+rx,y+4),'#120e0c65',None)
 def save(self,id,rot=0):
  if rot:self.im=self.im.rotate(rot,resample=Image.Resampling.BICUBIC)
  self.im.resize((N,N),Image.Resampling.LANCZOS).save(OUT/(id+'.png'),optimize=True)

def leaf(a,x,y,dx,dy,color='#648849',width=7):
 L=math.hypot(dx,dy);u,v=-dy/L*width,dx/L*width
 a.p([(x,y),(x+dx*.42+u,y+dy*.42+v),(x+dx,y+dy),(x+dx*.52-u,y+dy*.52-v)],color,'#35452a',1)
 a.l([(x,y),(x+dx*.8,y+dy*.8)],'#b6bc78',.7)
def flower(a,x,y,col,center='#e4b549',rad=5,petals=5):
 for i in range(petals):
  t=i*math.tau/petals;u=x+math.cos(t)*rad*.72;v=y+math.sin(t)*rad*.72;a.e((u-rad*.56,v-rad*.56,u+rad*.56,v+rad*.56),col,'#574936',.6)
 a.e((x-rad*.43,y-rad*.43,x+rad*.43,y+rad*.43),center,'#6c4a26',.7)
def fish(a,cooked=False):
 a.shadow(48,72,32);col='#a16c38' if cooked else '#8ca7a1';light='#e8b86e' if cooked else '#c6d9ce';dark='#654136' if cooked else '#455f61'
 a.p([(14,49),(28,33),(51,29),(73,42),(80,38),(91,29),(88,50),(91,67),(74,57),(51,68),(28,65)],col)
 a.p([(18,50),(32,39),(51,37),(70,47),(50,56),(31,57)],light,None);a.p([(45,30),(53,18),(65,34)],dark);a.p([(49,65),(61,75),(66,61)],dark);a.e((24,42,30,48),'#141d1b',None);a.arc((30,36,49,61),80,280,dark,2)
 for x in [46,54,62]:a.l([(x,42),(x-4,56)],dark if cooked else '#72918c',2 if cooked else 1)
 if cooked:a.p([(18,74),(37,71),(39,75),(20,79)],'#6b8d49','#3b5526',1)
def meat(a,kind):
 colors={'rabbit':('#bc746d','#edb2a1'),'roe':('#873b38','#d28372'),'raven':('#753d3b','#b87572'),'dried':('#6d3e2d','#ba7752')};c,h=colors[kind];a.shadow()
 if kind=='dried':
  for x,y in [(15,26),(30,14),(42,35)]:a.p([(x,y+11),(x+28,y),(x+36,y+10),(x+29,y+39),(x+3,y+49),(x-3,y+33)],c);a.l([(x+5,y+18),(x+26,y+7)],h,3)
 else:
  a.p([(18,41),(32,25),(54,22),(77,35),(78,56),(59,71),(35,73),(15,59)],c)
  a.p([(24,43),(37,32),(55,29),(69,39),(65,53),(48,62),(30,60)],h,None);a.l([(33,39),(48,47),(41,58)],'#f2c9b2',2)
  if kind=='rabbit':a.r((64,49,84,59),'#e7d8b7',O,1,4);a.e((78,44,90,64),'#f4dfbb')
  elif kind=='roe':a.e((50,39,65,56),'#e5c4a1',O,1);a.e((54,43,61,52),'#ac6b50',None)
  else:a.p([(18,42),(29,19),(38,37)],'#915a50');a.l([(32,33),(23,29)],h,2)
def hide(a,rabbit):
 a.shadow();c='#b5aaa0' if rabbit else '#a77b51';h='#e0d1b9' if rabbit else '#d5b17b'
 pts=[(35,12),(48,20),(60,12),(69,31),(84,38),(70,52),(76,77),(54,69),(45,84),(34,69),(15,76),(22,49),(11,36),(29,30)]
 a.p(pts,c);a.p([(38,24),(49,29),(60,23),(66,45),(57,66),(45,72),(32,64),(30,43)],h,None)
 for i in range(10):x=28+i*4;y=30+(i*19)%31;a.l([(x,y),(x+3,y+6)],'#807367' if rabbit else '#886744',1.2)
 if rabbit:a.p([(34,16),(34,5),(42,4),(48,20)],c);a.p([(50,20),(55,4),(63,6),(62,17)],c)
def bottle(a,col,shape='flask'):
 a.shadow(48,80,22);a.r((40,10,57,25),'#917249',O,1.7,2);a.r((37,20,60,29),'#b3aea2',O,1.5,2)
 a.p([(39,28),(58,28),(59,37),(71,45),(74,67),(62,80),(33,80),(23,67),(25,47),(37,37)],col);a.p([(34,46),(39,36),(44,38),(39,58),(39,69),(31,66)],'#dce4bf66',None);a.l([(50,30),(50,37)],'#e5ddac',2)
 if shape=='wine':a.r((29,48,68,67),'#d0b884',O,1.3,1);a.l([(35,53),(63,53),(63,62),(35,62),(35,53)],'#875537',1.5)
def vessel(a,kind):
 a.shadow();c={'cup':'#8e6241','bowl':'#b67e4a','flour':'#b98a53','grain':'#a17a43'}[kind]
 if kind=='cup':
  a.arc((61,31,86,62),-90,90,O,10);a.arc((61,31,86,62),-90,90,'#ac8158',6);a.p([(24,29),(69,29),(64,78),(30,78)],c);a.e((23,20,70,37),'#b88d61');a.e((29,24,64,32),'#48352a',None);a.l([(33,43),(37,70)],'#d2a16b',3)
 else:
  a.p([(15,40),(81,40),(72,69),(59,78),(37,78),(23,67)],c);a.e((14,28,82,52),'#d0a16b');a.e((20,32,76,48),'#4d3626',None)
  if kind=='flour':a.e((21,35,74,49),'#eee0ba',None);a.p([(24,39),(37,28),(52,24),(70,39),(64,47),(32,48)],'#f6e8cd',None);a.l([(30,36),(45,31)],'#fff8e4',2)
  if kind=='grain':
   for i in range(35):x=25+i*17%47;y=34+i*7%12;a.e((x,y,x+6,y+3),'#d4ad61','#8b6538',.5)
  a.l([(29,59),(39,69),(56,71)],'#dfb37d',2)
def weapons(a,id):
 steel='#aab8bc';hi='#e5e8df';dark='#55676a';gold='#bd9855';wood='#8f603a';leather='#694330'
 # each object drawn in a vertical weapon plane, rotated into the slot diagonally
 def shaft(y1=17,y2=80,w=6):a.r((48-w/2,y1,48+w/2,y2),wood,O,1.5,2);a.l([(47,y1+4),(47,y2-5)],'#d6a66f',1.5)
 def grip(y1,y2):a.r((43,y1,53,y2),leather,O,1.3,3);[a.l([(44,y),(52,y-2)],'#ba8a54',1) for y in range(y1+4,y2,5)]
 def blade(top,bottom,w):a.p([(48,top),(48+w,top+14),(48+w-2,bottom),(48-w+2,bottom),(48-w,top+14)],steel);a.p([(48,top+3),(48, bottom-1),(48+w-2,bottom-1),(48+w-1,top+14)],dark,None);a.l([(48,top+3),(48,bottom-2)],hi,1.4)
 if id in ['sword','greatsword','dagger']:
  top,bottom,w=(7,61,8) if id=='sword' else (3,55,10) if id=='greatsword' else (23,58,8)
  blade(top,bottom,w);a.r((31 if id=='greatsword' else 36,bottom-2,65 if id=='greatsword' else 60,bottom+4),gold,O,1.4,2);grip(bottom+4,85 if id=='greatsword' else 79);a.e((43,80 if id=='greatsword' else 76,53,89 if id=='greatsword' else 85),gold);return 40
 if id in ['spear','halberd','arrow','bolt']:
  shaft(16,87 if id!='bolt' else 76,4 if id in ['arrow','bolt'] else 6)
  if id=='halberd':a.p([(47,6),(52,26),(72,16),(70,35),(54,43),(46,37),(37,46),(36,29),(44,25)],steel);a.l([(53,29),(68,20)],hi,2)
  else:a.p([(48,5 if id=='spear' else 11),(57 if id=='spear' else 54,25),(48,36 if id=='spear' else 29),(39 if id=='spear' else 42,25)],steel);a.l([(48,9),(48,29)],hi,1.3)
  if id in ['arrow','bolt']:a.p([(46,56),(37,68),(37,81),(46,77)],'#bba885' if id=='arrow' else '#7c8f89');a.p([(50,56),(59,68),(59,81),(50,77)],'#dfccb0' if id=='arrow' else '#95a9a1');
  return 43
 if id in ['axe','greataxe','mace','warhammer']:
  shaft(21,85,8);grip(65,85)
  if id in ['axe','greataxe']:
   a.p([(44,18),(64,10),(77,15),(82,41),(68,47),(45,37)],steel);a.p([(69,12),(77,15),(82,41),(68,47),(71,34)],hi,None)
   if id=='greataxe':a.p([(45,18),(27,9),(15,17),(12,42),(25,47),(45,37)],steel);a.l([(18,19),(16,39)],hi,3)
   a.r((42,16,54,39),dark)
  elif id=='mace':
   a.e((33,11,63,40),dark);a.p([(48,4),(54,14),(65,12),(62,22),(71,27),(61,32),(62,42),(50,40),(42,47),(38,37),(27,38),(34,27),(29,18),(41,16)],steel);a.e((43,21,53,31),hi,None)
  else:a.r((26,14,70,39),steel,O,2,2);a.p([(28,14),(39,9),(39,43),(28,38)],dark);a.p([(58,14),(69,14),(69,38),(58,38)],hi,None);a.l([(41,18),(56,18)],hi,2)
  return 38
 if id in ['shortbow','longbow','crossbow']:
  if id=='crossbow':
   shaft(15,86,11);a.r((41,42,55,70),'#876345');a.l([(44,23),(22,19),(9,35),(26,47),(48,44),(70,47),(87,35),(74,19),(52,23)],O,7);a.l([(44,23),(22,19),(9,35),(26,47),(48,44),(70,47),(87,35),(74,19),(52,23)],'#ad8351',4);a.l([(9,35),(48,53),(87,35)],'#d5cbad',1.4);a.r((42,37,54,47),steel);return 36
  lim=8 if id=='longbow' else 17;pts=[(57,lim),(43,lim+10),(29,32),(26,48),(29,64),(43,86-lim+8),(57,96-lim)]
  a.l(pts,O,8);a.l(pts,'#b78349',5);a.l([(57,lim),(57,96-lim)],'#dfceaa',1.5);a.l([(26,41),(26,55)],'#57392a',7);return -37
 raise ValueError(id)

def herb(a,id):
 # distinct botanical silhouettes, not reused world vegetation sprites
 name=id.split('.')[-1].removeprefix('herb_');a.shadow(49,81,23)
 configs={'chamomile':('#eef1d9','#d6ae38',5,'daisy'),'mint':('#648a47',None,0,'broad'),'sage':('#839b79','#a78dbb',3,'broad'),'plantain':('#7a9252','#9d8353',3,'long'),'nettle':('#4e8444',None,0,'serrated'),'yarrow':('#aec28a','#e9dfba',5,'fine'),'comfrey':('#446b4c','#9180b1',4,'broad'),'valerian':('#659151','#e8b3c2',5,'fine'),'lavender':('#717e73','#9a7cbb',4,'spike'),'thyme':('#8b9860','#c18cae',4,'little'),'wormwood':('#91a28a',None,0,'fine'),'st_john':('#678d46','#efd267',5,'little'),'horsetail':('#618949',None,0,'horsetail'),'lemonbalm':('#8aaa60',None,0,'broad')}
 green,fl,n,shape=configs[name]
 for j,dx in enumerate([-20,-6,9,23]):
  x=47+dx*.18;top=25+(j*9)%17;tx=48+dx;a.l([(x,79),(x+dx*.35,58),(tx,top)],'#44643a',3)
  if shape=='horsetail':
   for k in range(4):y=top+8+k*10;xx=tx+(x-tx)*(y-top)/(79-top);a.l([(xx-12,y+5),(xx,y),(xx+12,y+5)],green,2)
  else:
   for k in range(3):y=top+12+k*12;xx=tx+(x-tx)*(y-top)/(79-top);span=15 if shape in ['broad','serrated'] else 8 if shape in ['little','fine','spike'] else 13;w=7 if shape=='broad' else 5 if shape=='serrated' else 3
   # each stem carries spaced pairs of leaves
   for k in range(3):
    y=top+12+k*12;xx=tx+(x-tx)*(y-top)/(79-top);leaf(a,xx,y,-span,-8,green,w);leaf(a,xx,y+4,span,-9,green,w)
   if fl:
    if shape=='spike' or name=='plantain':
     for k in range(5):a.e((tx-5+(k%2)*2,top-13+k*4,tx+5,top-7+k*4),fl,'#514739',.6)
    else:flower(a,tx,top,fl,'#e1b543' if shape=='daisy' else '#b28b49',5 if n>3 else 4,n)
 a.r((42,68,55,73),'#c5a06a',O,1,1)

def other(a,id):
 a.shadow()
 if id=='salve':
  a.r((22,35,74,76),'#a78354',O,2,8);a.e((21,27,75,47),'#d6b77c');a.e((27,31,69,42),'#e7d7a2');a.r((23,25,73,35),'#5f7c4c',O,1.5,3);a.r((31,50,65,65),'#e2cb94',O,1,2);flower(a,48,57,'#fff0c7','#cda42f',6)
 elif id in ['iron-ore','copper-ore','silver-ore']:
  vein={'iron-ore':('#ba7652','#a86647','#d2915c'),'copper-ore':('#79a58a','#559074','#c38753'),'silver-ore':('#e2e4e6','#9eaebe','#cad8e0')}[id]
  a.p([(12,62),(19,35),(38,23),(61,28),(83,43),(86,65),(65,80),(29,77)],'#675e56')
  a.p([(19,35),(38,23),(61,28),(70,43),(48,55),(27,48)],'#aaa092')
  a.p([(48,55),(70,43),(83,43),(86,65),(65,80),(48,72)],'#52534e')
  a.p([(25,39),(39,30),(48,36),(38,46)],vein[0],'#704830')
  a.p([(51,57),(68,44),(79,50),(71,66),(59,70)],vein[1],'#633e32')
  a.p([(18,60),(30,51),(41,60),(34,70)],vein[2],'#76503c')
  a.l([(30,26),(40,21),(59,26)],'#e0c1a0',1.8)
 elif id=='charcoal':
  for x,y,z in [(13,50,24),(40,49,26),(58,38,25),(29,30,27),(52,59,25)]:
   a.p([(x,y),(x+z*.55,y-9),(x+z,y+4),(x+z*.8,y+18),(x+5,y+20)],'#333937','#171b19')
   a.p([(x,y),(x+z*.55,y-9),(x+z,y+4),(x+z*.38,y+7)],'#5a625d',None)
   a.l([(x+5,y+3),(x+12,y+7),(x+9,y+13)],'#92928a',1)
 elif id=='pickaxe':
  a.l([(22,84),(66,28)],O,10);a.l([(22,84),(66,28)],'#93643c',7);a.l([(21,81),(64,30)],'#d1a26d',2)
  a.p([(36,15),(49,12),(67,18),(83,34),(88,49),(78,39),(65,30),(51,25),(39,27),(27,36)],'#8b9b9b','#394445',2)
  a.l([(35,18),(49,15),(65,21),(78,33)],'#d1d9cf',2)
  a.p([(60,24),(67,27),(63,34),(56,31)],'#51473c')
 elif id=='iron-bar':
  a.p([(15,42),(55,19),(83,32),(82,53),(41,77),(15,64)],'#5c6e71');a.p([(15,42),(55,19),(83,32),(42,56)],'#b9c3c0');a.p([(42,56),(83,32),(82,53),(41,77)],'#829497');a.l([(24,43),(55,25),(72,33)],'#e4e6d9',2)
 elif id=='fishing-rod':
  a.l([(15,82),(35,57),(59,31),(81,12)],O,7);a.l([(15,82),(35,57),(59,31),(81,12)],'#ad7846',4);a.l([(81,12),(85,56),(78,69)],'#cab993',1.5);a.arc((70,58,84,75),0,260,'#cad0c8',2);a.e((29,59,45,75),'#867758');a.e((34,64,40,70),'#d5bb84');
 elif id=='fauna.raven-feather':
  a.p([(23,77),(27,49),(43,25),(67,9),(79,12),(76,36),(64,55),(45,70)],'#39484c');a.p([(31,64),(46,36),(73,15),(63,44),(48,60)],'#64757a',None);a.l([(20,85),(71,16)],'#a5a9a0',2);[a.l([(32+i*5,65-i*7),(25+i*5,55-i*7)],'#a0aba8',1) for i in range(5)]
 elif id=='bread':
  a.e((11,28,85,77),'#8f582e');a.e((14,24,82,70),'#c38b48');a.arc((20,30,77,64),190,345,'#e6b96f',3);[a.arc((x,29,x+18,59),90,270,'#f1cb85',4) for x in (24,39,54)]
 elif id=='cheese':
  a.p([(16,45),(65,24),(85,52),(85,71),(16,76)],'#d7a44b');a.p([(16,45),(65,24),(85,52),(17,56)],'#f5d47a');a.p([(17,56),(85,52),(85,71),(16,76)],'#dca845');[a.e((x,y,x+r,y+r),'#9f7434','#cf9d45',.7) for x,y,r in [(36,61,7),(61,57,9),(23,67,5),(53,40,6),(70,43,5)]]
 elif id=='water-flask':
  a.p([(39,19),(55,17),(58,37),(71,46),(75,64),(65,78),(34,80),(21,66),(24,49),(36,37)],'#9b7045');a.r((39,11,56,23),'#c4a372');a.arc((25,14,71,55),180,360,'#a99163',3);a.l([(36,43),(30,62),(38,72)],'#dab27d',3);a.l([(63,44),(67,66),(62,72)],'#715035',2)
 elif id=='candle':
  a.e((22,70,76,83),'#a18a62');a.r((35,30,62,76),'#dfd2ad',O,2,4);a.e((35,25,62,37),'#f7e9c4');a.p([(39,29),(39,51),(43,54),(46,33)],'#f0e2bd',None);a.l([(48,29),(48,20)],'#3b2e25',2);a.p([(48,7),(56,17),(53,26),(45,27),(40,20)],'#e7a744','#8e5a32',1);a.e((46,17,51,24),'#fff4bf',None)
 elif id=='rope':
  for j in range(3):a.e((12+j*4,22+j*7,84-j*4,74-j*2),'#a78551',O,2);a.e((24+j*4,34+j*7,72-j*4,63-j*2),'#00000000',O,1)
  for j in range(12):x=16+j*5;y=29+(j*7)%34;a.l([(x,y),(x+3,y+4)],'#d5b579',2)
  a.l([(60,62),(79,75),(84,64)],O,8);a.l([(60,62),(79,75),(84,64)],'#b99a65',5)
 elif id=='documents':
  a.p([(24,16),(62,10),(77,61),(38,77)],'#aa956e');a.p([(18,26),(64,20),(77,74),(29,83)],'#e1cca0');[a.l([(30,34+i*7),(60+i%2*4,32+i*7)],'#867457',1.6) for i in range(5)];a.e((51,60,72,81),'#a14638');a.e((57,65,66,74),'#d17a56')
 elif id=='clothes':
  a.p([(33,15),(63,15),(85,29),(74,47),(65,41),(69,78),(27,78),(31,41),(22,47),(11,29)],'#7e8d70');a.p([(33,15),(48,27),(63,15),(60,39),(36,39)],'#b8b293');a.l([(35,37),(34,66),(59,71)],'#c4c5a2',2);a.r((29,54,66,61),'#674c37');a.r((44,53,53,62),'#c59f61')
 elif id in ['gambeson','leather-vest']:
  leather=id=='leather-vest';c='#835033' if leather else '#b2a288';h='#c18d59' if leather else '#ded0aa';a.shadow()
  a.p([(34,12),(62,12),(78,25),(69,42),(65,36),(70,78),(26,78),(31,36),(27,42),(18,25)],c,O,2)
  a.p([(34,12),(48,26),(62,12),(59,23),(48,31),(37,23)],'#43352b');a.l([(31,35),(28,75),(66,75)],h,2)
  if leather:
   a.p([(33,29),(45,33),(45,70),(33,73)],'#9e6843');a.p([(51,33),(64,29),(64,73),(51,70)],'#9e6843')
   for y in [37,49,61]:a.r((37,y,59,y+4),'#44372c',O,1,1);a.r((45,y-1,52,y+5),'#d0b078',O,1,1)
  else:
   for x in range(32,65,8):a.l([(x,29),(x-2,73)],'#786854',1.2)
   for y in range(32,73,9):a.l([(32,y),(64,y)],'#e5d4ae',.8)
   a.l([(48,30),(48,76)],'#5c4736',2)
 elif id=='iron-helmet':
  a.shadow();a.p([(17,58),(22,35),(33,19),(48,12),(64,19),(75,35),(80,58),(69,72),(58,74),(58,43),(38,43),(38,74),(27,72)],'#778989',O,2)
  a.p([(22,53),(28,32),(43,20),(48,16),(48,39),(36,43),(31,59)],'#b6c3bd',None);a.p([(48,12),(55,21),(56,42),(48,51),(40,42),(41,21)],'#9aa9a5')
  a.l([(17,58),(34,58),(38,43),(58,43),(62,58),(80,58)],'#3f4846',3);a.r((44,40,52,66),'#b2b9ae',O,1,1)
  for x in [24,31,65,72]:a.e((x-2,59,x+2,63),'#c3ba9a',O,.7)
 elif id=='leather-boots':
  a.shadow()
  for x,y in [(15,10),(43,22)]:
   a.p([(x+5,y),(x+31,y),(x+28,y+38),(x+41,y+48),(x+43,y+57),(x+35,y+63),(x+3,y+63),(x,y+56),(x+4,y+38)],'#805236',O,2)
   a.p([(x+8,y+5),(x+18,y+5),(x+15,y+34),(x+9,y+42)],'#af7a4d',None);a.l([(x+4,y+12),(x+28,y+12)],'#4b3328',4);a.l([(x+3,y+58),(x+40,y+58)],'#4d392c',3)
   for k in range(3):a.l([(x+11,y+20+k*5),(x+22,y+23+k*5)],'#d9b685',1)
 elif id=='leather-gloves':
  a.shadow()
  for x,y in [(12,13),(45,19)]:
   a.p([(x+9,y+62),(x+8,y+38),(x,y+27),(x+4,y+22),(x+13,y+30),(x+13,y+6),(x+18,y+2),(x+22,y+6),(x+22,y+24),(x+26,y+1),(x+31,y+4),(x+30,y+27),(x+35,y+9),(x+39,y+12),(x+36,y+37),(x+32,y+62)],'#93623f',O,1.3)
   a.l([(x+13,y+41),(x+28,y+45)],'#bc8a5a',2);a.r((x+10,y+51,x+32,y+62),'#5f4332',O,1,2)
 elif id=='linen-trousers':
  a.shadow();a.p([(28,13),(68,13),(72,39),(76,78),(56,80),(48,44),(40,80),(20,78),(24,38)],'#a5a293',O,2)
  a.p([(30,22),(46,24),(41,46),(34,75),(25,75)],'#c4c0aa',None);a.p([(50,24),(65,22),(69,74),(59,75)],'#8d8a79',None);a.r((27,13,69,21),'#6b533c');a.l([(48,21),(48,39)],'#534e43',1.5);a.l([(45,20),(40,31),(48,27),(57,33)],'#dcd0aa',1.5)
 elif id=='wood-pendant':
  a.shadow(48,79,16);a.arc((17,7,79,66),0,360,'#a48960',3);a.e((36,43,60,78),'#73492f',O,2);a.e((40,47,56,74),'#b17f49',O,1);a.l([(48,51),(48,69)],'#6b482d',2);a.l([(43,58),(48,53),(53,58)],'#ead2a0',2);a.l([(44,64),(48,60),(52,64)],'#ead2a0',1.4)
 elif id=='roast-rabbit':
  a.shadow();a.e((10,26,86,79),'#898f83',O,2);a.e((16,30,80,73),'#c4c0a3',O,1);a.p([(24,45),(34,30),(58,28),(73,45),(67,62),(41,67),(24,59)],'#9e6637',O,2);a.p([(32,41),(46,34),(59,35),(66,45),(56,51),(34,52)],'#d19d54',None);a.l([(62,46),(76,38)],'#f1dab0',5);a.e((72,33,81,43),'#efd5ae',O,1);leaf(a,28,66,-12,-6,'#68864e',4);leaf(a,63,65,12,-7,'#68864e',4);a.l([(38,44),(47,47),(55,43)],'#774331',2)
 elif id=='berry-juice':
  bottle(a,'#9b3d58');a.e((31,50,45,63),'#c66878',None);a.e((18,72,29,83),'#ad455b',O,1);a.e((26,76,37,87),'#bd526c',O,1);leaf(a,22,75,-13,-5,'#678d4a',4)
 elif id=='amber-road-pendant':
  a.shadow(48,79,20);a.arc((17,7,79,65),0,360,'#a48960',3)
  a.p([(48,37),(62,47),(65,66),(48,82),(31,66),(34,47)],'#a5874b',O,2)
  a.p([(48,43),(58,51),(59,64),(48,75),(37,64),(38,51)],'#ca7a28','#69462c',1)
  a.p([(39,53),(48,45),(54,51),(49,58),(43,62)],'#f1b85e',None)
  a.l([(48,54),(48,69)],'#6a4327',2);a.l([(43,58),(48,53),(53,58)],'#6a4327',1.5)
 elif id=='road-chronicle':
  a.shadow();a.p([(17,20),(64,13),(79,24),(76,78),(30,85),(16,72)],'#664c37',O,2);a.p([(24,69),(75,64),(75,77),(30,82)],'#daceae',O,1);a.p([(17,20),(64,13),(78,24),(74,65),(25,72)],'#887053',O,1.5);a.l([(25,24),(29,65)],'#b39870',3);a.p([(34,29),(65,25),(65,54),(37,60)],'#b9a17c',O,1);a.l([(40,39),(57,36)],'#66533f',1.2);a.l([(39,45),(56,43)],'#66533f',1.2);a.l([(39,51),(53,49)],'#66533f',1.2);a.r((60,44,77,50),'#504032',O,1,1)
 elif id=='watch-medallion':
  a.shadow(48,79,20);a.arc((16,7,80,64),0,360,'#75664e',3);a.e((28,37,68,81),'#5f6e70',O,2);a.e((34,43,62,75),'#a6b0a7',O,1.4);a.p([(48,48),(57,58),(48,70),(39,58)],'#596765',O,1);a.l([(48,53),(48,65)],'#d8d6b7',1.5)
  for angle in range(0,360,45):
   rad=math.radians(angle);a.l([(48+17*math.cos(rad),59+19*math.sin(rad)),(48+14*math.cos(rad),59+16*math.sin(rad))],'#cec8b2',1)
 elif id=='apprentice-handbook':
  a.shadow();a.p([(17,20),(64,13),(79,24),(76,78),(30,85),(16,72)],'#4c5141',O,2);a.p([(24,69),(75,64),(75,77),(30,82)],'#daceae',O,1);a.p([(17,20),(64,13),(78,24),(74,65),(25,72)],'#607257',O,1.5);a.l([(25,24),(29,65)],'#b39870',3);a.r((35,30,65,57),'#344737',O,1,2);a.l([(40,51),(58,35)],'#cebe91',4);a.r((47,31,64,39),'#969c8d',O,1,1)
 elif id=='herbalist-notes':
  a.shadow();a.p([(20,12),(69,17),(80,74),(30,84),(15,68)],'#d7c6a0',O,2);a.l([(29,28),(63,31)],'#877451',1.5);a.l([(28,35),(60,38)],'#877451',1.5);a.l([(35,68),(57,44)],'#566b3c',2);leaf(a,45,57,-12,-12,'#819754',4);leaf(a,49,53,13,0,'#6d8749',4);leaf(a,39,65,-10,-10,'#7c9252',4);a.e((62,62,75,76),'#a34c3b',O,1.3)
 elif id=='linen-cloth':
  a.p([(18,31),(66,16),(79,29),(74,72),(34,80),(18,66)],'#b9af91',O,2);a.p([(18,31),(66,16),(79,29),(39,44)],'#e4d7b4');a.p([(39,44),(79,29),(74,72),(34,80)],'#c8bb96');a.l([(39,44),(34,80)],'#97866d',1.8)
  for y in range(49,75,5):a.l([(42,y),(72,y-10)],'#a99c7e',.8)
 elif id=='tanned-leather':
  a.p([(21,20),(46,13),(72,22),(82,46),(69,74),(37,81),(14,64)],'#a46c40',O,2);a.p([(26,30),(48,24),(63,31),(72,46),(61,64),(35,71),(23,60)],'#c99460',None)
  for y in range(34,65,6):a.l([(30,y),(63,y-5)],'#a27852',1)
 elif id in ['iron-nails','iron-rivets']:
  if id=='iron-nails':
   for x,y in [(15,54),(26,35),(42,49),(55,20),(66,38)]:
    a.l([(x,y),(x+18,y+28)],O,5);a.l([(x,y),(x+18,y+28)],'#aeb5ab',2.8);a.e((x-5,y-3,x+5,y+3),'#7a8a86',O,1)
  else:
   for x,y in [(24,31),(48,25),(68,36),(24,57),(48,52),(67,65)]:
    a.e((x-9,y-7,x+9,y+8),'#647473',O,1.3);a.e((x-5,y-4,x+5,y+3),'#b2b9ae',None);a.l([(x-3,y+1),(x+4,y-2)],'#dce0cf',1)
 elif id=='leather-straps':
  for x,y in [(15,22),(29,15),(43,25)]:
   a.p([(x,y),(x+12,y-5),(x+35,y+46),(x+23,y+52)],'#8d5b39',O,1.4);a.l([(x+3,y),(x+25,y+46)],'#cb9b62',1.5)
   for z in [8,17,26]:a.e((x+z*.43+4,y+z-2,x+z*.43+7,y+z+1),'#473329',None)
 elif id=='wooden-handle':
  a.l([(22,76),(72,22)],O,13);a.l([(22,76),(72,22)],'#ac7947',10);a.l([(22,72),(69,21)],'#d8b27a',2.5);a.r((17,71,29,81),'#6b4d35',O,1,3)
 elif id=='salt':
  a.p([(18,73),(29,44),(46,39),(62,46),(78,73),(65,80),(31,80)],'#b5a17c',O,2);a.e((25,39,71,54),'#e3dcca',O,1);a.p([(31,44),(48,27),(65,44),(56,48),(36,48)],'#f5efda',None)
  for x,y in [(39,40),(47,35),(53,44),(59,42)]:a.e((x-1,y-1,x+1,y+1),'#9f9784',None)
 elif id=='chainmail':
  a.p([(32,12),(64,12),(83,27),(73,49),(65,42),(69,81),(27,81),(31,42),(23,49),(13,27)],'#738482',O,2);a.p([(32,12),(48,25),(64,12),(60,23),(48,33),(36,23)],'#3c4745')
  for y in range(29,78,6):
   for x in range(32+(y//6%2)*3,66,6):a.e((x-3,y-3,x+4,y+3),None,'#b4beb2',.8)
  a.r((28,55,68,61),'#674c35',O,1,1);a.r((44,54,52,62),'#d0b077',O,1,1)
 elif id in ['iron-bracers','iron-greaves']:
  long=id=='iron-greaves'
  for x,y in [(17,13),(48,21)]:
   h=62 if long else 45
   a.p([(x+4,y),(x+25,y+3),(x+29,y+h-5),(x+15,y+h),(x,y+h-5)],'#748688',O,2)
   a.p([(x+6,y+5),(x+14,y+3),(x+16,y+h-5),(x+5,y+h-7)],'#aebeb6',None);a.l([(x+17,y+7),(x+20,y+h-6)],'#4b5957',1.6)
   for k in [12,h-14]:a.r((x+2,y+k,x+27,y+k+4),'#78543b',O,1,1)
 elif id in ['leather-cap','linen-hood']:
  leather=id=='leather-cap';c='#85583b' if leather else '#aca99a';h='#bb8b60' if leather else '#d8d0b7'
  a.p([(18,63),(20,38),(33,19),(48,12),(63,20),(76,39),(78,63),(64,80),(54,74),(54,46),(42,46),(42,74),(32,80)],c,O,2)
  a.p([(25,39),(36,23),(48,16),(48,41),(38,49),(31,68)],h,None);a.l([(48,17),(48,41)],'#7c6854',1.6);a.l([(22,58),(38,58)],h,2);a.l([(58,58),(76,58)],h,2)
 elif id=='travel-cloak':
  a.p([(33,13),(63,13),(70,25),(83,78),(48,85),(13,78),(26,25)],'#5d7464',O,2);a.p([(33,13),(48,24),(63,13),(58,29),(48,35),(38,29)],'#9eaa85')
  a.p([(30,30),(43,35),(32,75),(20,77)],'#879981',None);a.p([(53,36),(65,29),(76,76),(64,78)],'#3d574f',None);a.l([(48,35),(48,81)],'#354c44',2);a.e((44,27,52,35),'#c4a06a',O,1)
 elif id=='linen-tunic':
  a.p([(33,15),(63,15),(84,29),(73,47),(65,41),(69,78),(27,78),(31,41),(22,47),(12,29)],'#c0b89d',O,2);a.p([(33,15),(48,27),(63,15),(59,38),(37,38)],'#e7dbb9');a.l([(34,40),(34,70),(60,72)],'#9f967f',1.5);a.r((29,54,66,59),'#68624e',O,1,1)
 elif id=='leather-belt':
  a.e((15,24,83,74),'#805137',O,2);a.e((27,33,71,64),'#00000000',O,1.5);a.arc((15,24,83,74),190,325,'#c28f5b',3);a.r((40,62,59,80),'#c7a670',O,1.5,2);a.r((44,66,55,76),'#61442e',O,1,1);a.l([(48,67),(48,77)],'#d9b97e',1.5)
 elif id in ['amber-gem','garnet-gem']:
  amber=id=='amber-gem';c='#ca7c2d' if amber else '#96384d';h='#ffcb6e' if amber else '#e37786';dark='#8f4823' if amber else '#5c2d42'
  a.p([(48,12),(70,27),(80,51),(62,77),(33,78),(16,51),(26,28)],c,O,2);a.p([(48,12),(70,27),(53,39),(26,28)],h,None);a.p([(53,39),(80,51),(62,77),(49,59)],dark,None);a.p([(26,28),(53,39),(49,59),(16,51)],h,None);a.l([(31,30),(48,19),(63,29)],'#f1d8b4',2)
 elif id in ['iron-ring','amber-ring','garnet-medallion']:
  if id=='garnet-medallion':
   a.arc((16,7,80,65),0,360,'#a8a590',3);a.p([(48,38),(64,49),(63,69),(48,82),(33,69),(32,49)],'#8e9990',O,2);a.p([(48,44),(58,52),(56,67),(48,74),(40,67),(38,52)],'#983b50',O,1.1);a.p([(48,44),(58,52),(45,60),(38,52)],'#e17786',None)
  else:
   a.e((24,29,73,79),'#8f9b96',O,2);a.e((34,39,63,69),'#00000000',O,1);a.arc((27,31,70,76),200,330,'#d7ded0',3)
   if id=='amber-ring':a.p([(48,16),(60,26),(56,39),(40,39),(36,26)],'#c58232',O,1.4);a.p([(48,16),(57,26),(44,29),(36,26)],'#f9cb75',None)
   else:a.r((38,25,59,38),'#74817f',O,1.5,2);a.l([(42,29),(55,29)],'#d9dacc',1.5)
 elif id=='mushroom-stew':
  a.e((10,28,86,70),'#644b35',O,2);a.e((14,28,82,57),'#9d7847',O,1);a.p([(12,45),(21,68),(39,79),(60,79),(77,68),(84,45),(65,58),(30,58)],'#8e7960',O,1.5)
  for x,y in [(30,42),(48,38),(62,45)]:a.e((x-7,y-5,x+7,y+4),'#b6a580',O,1);a.r((x-2,y,x+2,y+7),'#e5d1a2',O,.7,1)
 elif id=='roast-venison':
  a.e((10,24,86,80),'#9a9d8b',O,2);a.e((16,29,80,74),'#c7c2a8',O,1);a.p([(24,43),(37,29),(65,33),(73,49),(63,68),(34,66),(21,55)],'#8a4c34',O,2);a.p([(32,43),(43,36),(59,38),(65,45),(51,53),(35,52)],'#bd8150',None)
  for x in [36,47,58]:a.l([(x,47),(x+4,58)],'#613a2a',2)
  leaf(a,24,67,-10,-4,'#698c4c',4);leaf(a,70,62,9,-6,'#698c4c',4)
 elif id in ['herb-bread','cheese-pie','berry-pastry']:
  if id=='herb-bread':
   a.p([(13,55),(24,29),(46,21),(73,30),(83,49),(75,69),(51,77),(26,74)],'#a76c37',O,2);a.p([(24,32),(47,24),(70,33),(75,47),(49,55),(26,49)],'#d5a45e',None)
   for x in [32,47,62]:a.l([(x,34),(x+9,43)],'#f0cf89',2);leaf(a,x,47,6,-6,'#64844a',3)
  else:
   pie=id=='cheese-pie';a.e((14,25,82,76),'#a66e35',O,2);a.e((20,30,76,69),'#e5ba72' if pie else '#ca9b64',O,1.4)
   if pie:
    for x,y in [(32,40),(47,34),(60,44),(39,55),(58,57)]:a.e((x-3,y-2,x+4,y+3),'#a7793c',None)
    a.p([(48,48),(79,39),(79,63)],'#e4c47f',O,1.1)
   else:
    for x,y in [(34,39),(47,34),(58,43),(41,56),(60,57)]:a.e((x-5,y-5,x+5,y+5),'#4d526f',O,1);a.e((x-3,y-3,x,y),'#9ba1c1',None)
 elif id=='smoked-fish':
  fish(a,True);a.l([(25,52),(64,48)],'#785236',2);a.l([(35,38),(37,60)],'#67442b',1.6);a.l([(50,39),(51,61)],'#67442b',1.6)
 elif id in ['blueberry-juice','mint-berry-drink']:
  blue=id=='blueberry-juice';bottle(a,'#4e4b7f' if blue else '#779362')
  for x,y in [(20,74),(29,80),(37,75)]:a.e((x-5,y-5,x+5,y+5),'#626f9b' if blue else '#b84b56',O,1)
  if not blue:leaf(a,25,74,-12,-12,'#7ca064',5);leaf(a,25,74,8,-14,'#5e8e4d',5)
 elif id in ['herbal-poultice','restorative-balm','healing-elixir']:
  if id=='herbal-poultice':
   a.r((19,27,75,76),'#d6c6a5',O,2,6);a.p([(25,32),(69,33),(62,67),(31,69)],'#91a36c',O,1);a.l([(26,30),(67,72)],'#a27f51',4);leaf(a,45,52,-10,-12,'#6a8b4e',5);leaf(a,45,52,14,-4,'#789957',5)
  elif id=='restorative-balm':
   a.r((23,38,73,79),'#9d8b62',O,2,7);a.e((22,32,74,49),'#c9b57a',O,1.5);a.e((30,35,67,44),'#68884d',O,1);a.r((30,55,66,70),'#ddd2a2',O,1,2);leaf(a,46,66,12,-8,'#66874e',4)
  else:
   bottle(a,'#a2493f');a.r((35,48,61,65),'#e0cba1',O,1,2);a.l([(43,57),(54,57)],'#96463b',2);a.l([(48,52),(48,62)],'#96463b',2)
 elif id in ['field-cookbook','merchant-ledger','gem-notes']:
  if id=='merchant-ledger':
   a.p([(19,13),(70,20),(81,73),(28,84),(15,68)],'#d2b88a',O,2)
   for y in range(31,71,8):a.l([(28,y),(63,y+1)],'#806747',1)
   a.l([(48,26),(55,74)],'#9b7a52',1.5);a.e((62,65,76,79),'#9e4940',O,1)
  else:
   gem=id=='gem-notes';a.p([(17,20),(64,13),(79,24),(76,78),(30,85),(16,72)],'#4c5165' if gem else '#886342',O,2);a.p([(24,69),(75,64),(75,77),(30,82)],'#daceae',O,1);a.p([(17,20),(64,13),(78,24),(74,65),(25,72)],'#69728a' if gem else '#a77c51',O,1.5);a.l([(25,24),(29,65)],'#b39870',3);a.r((35,30,65,58),'#d2b78a',O,1,2)
   if gem:a.p([(50,34),(60,42),(50,54),(40,42)],'#9e4050',O,1);a.l([(43,43),(50,36),(57,42)],'#ec9c92',1.4)
   else:a.e((40,37,60,52),'#836845',O,1);a.l([(39,45),(61,45)],'#a07b4f',2);a.l([(60,45),(67,39)],'#806747',2)
 elif id=='coins':
  for x,y in [(28,57),(56,62),(43,40),(25,32),(64,37)]:a.e((x-13,y-13,x+13,y+13),'#bd9347',O,1.6);a.e((x-9,y-9,x+9,y+9),'#e1bc6c','#886835',1);a.l([(x,y-5),(x,y+5)],'#9e7134',2);a.arc((x-10,y-10,x+10,y+10),205,330,'#f7d58a',1.6)
 elif id=='book':
  a.p([(22,17),(64,13),(78,28),(76,76),(29,82),(17,72)],'#694d36');a.p([(24,70),(75,65),(75,76),(29,82)],'#d9c49d');a.p([(22,17),(64,13),(77,25),(72,66),(24,72)],'#81513d');a.l([(29,23),(32,65)],'#b48051',3);a.r((39,31,63,53),'#a88151','#dfbe83',1,2);a.l([(45,42),(57,42)],'#e2c996',2)
 elif id in ['wood','plank']:
  if id=='wood':a.p([(16,33),(55,17),(80,35),(81,64),(42,81),(16,65)],'#8d5f3d');a.p([(16,33),(55,17),(80,35),(42,52)],'#c49965');a.p([(42,52),(80,35),(81,64),(42,81)],'#a77b49');a.e((25,32,50,45),'#b28a5a','#785237',1);a.e((31,35,44,42),'#d1a26d','#886344',1)
  else:a.p([(12,62),(71,11),(85,22),(26,76),(12,73)],'#bd9361');a.p([(26,76),(85,22),(85,34),(27,87)],'#805b3b');a.l([(24,65),(73,22)],'#e2bd84',2);a.l([(33,60),(70,28)],'#936c47',1.4)
 elif id=='shield':
  a.p([(48,11),(79,24),(76,55),(62,72),(48,83),(34,72),(20,55),(17,24)],'#9e9c85',O,2);a.p([(48,18),(72,29),(69,53),(48,75),(27,53),(24,29)],'#537e7f');a.l([(48,20),(48,72)],'#839d95',3);a.e((38,39,58,59),'#d2bd85',O,2);a.e((43,43,54,54),'#eed5a1',None)
 elif id=='ring':
  a.e((24,28,73,77),'#c09b54',O,2);a.e((34,37,63,68),'#00000000',O,1);a.arc((27,30,70,74),200,330,'#f8d994',3);a.p([(39,28),(48,19),(57,28),(48,38)],'#dae0c7','#786139',1.5)
 elif id=='purse':
  a.p([(35,18),(61,18),(56,32),(73,47),(77,66),(66,79),(30,79),(19,65),(24,45),(39,32)],'#9b7149');a.l([(31,31),(65,31)],'#e1bb75',4);a.l([(39,38),(34,68)],'#d5a570',2);a.l([(61,37),(65,64)],'#654831',2);a.e((57,34,65,42),'#e9c781')
 elif id=='bandage':
  a.r((20,23,58,67),'#d9ccb0',O,2,9);a.e((19,21,59,42),'#f0e5c9');a.e((30,26,48,37),'#a79a7f');a.p([(56,42),(76,49),(77,77),(46,73),(40,56)],'#ede1c5');a.l([(46,56),(73,62)],'#b6a78a',2);a.l([(48,65),(74,69)],'#b6a78a',1.5)
 elif id=='wine':bottle(a,'#70454c','wine')
 else:raise ValueError(id)

def gather(a,id):
 name=id.split('.')[-1];a.shadow(48,80,23)
 if name=='rock_small':a.p([(15,57),(24,31),(51,22),(75,34),(83,58),(65,75),(34,76)],'#7f8680');a.p([(24,31),(51,22),(75,34),(54,49),(30,46)],'#adb3a7');a.p([(54,49),(75,34),(83,58),(65,75)],'#5e6b66');a.l([(30,37),(48,31)],'#d2d3bb',2);return
 if 'berry_bush' in name:
  red='raspberry' in name
  for i in range(9):x=22+i*6;y=26+(i*13)%31;a.l([(48,81),(x,y)],'#6f5636',2);leaf(a,x,y,-10,-14,'#5d8247',8);leaf(a,x,y,13,-8,'#86a45d',7)
  for i in range(12):x=22+i*17%53;y=24+i*11%38;a.e((x-4,y-4,x+5,y+5),'#b94b4a' if red else '#526694','#422f38',1);a.e((x-1,y-2,x+1,y),'#e5b3a5' if red else '#a6b0d2',None)
  return
 if name in ['gather_blueberries','gather_raspberries']:
  red='raspberries' in name
  for x,y in [(25,55),(45,38),(64,54),(44,66),(61,34),(28,31)]:
   if red:
    for i in range(7):t=i*math.tau/6;a.e((x+math.cos(t)*6-5,y+math.sin(t)*6-5,x+math.cos(t)*6+5,y+math.sin(t)*6+5),'#b64748','#74363b',.8)
   else:a.e((x-12,y-11,x+12,y+11),'#536f9e','#293a53',1.5);a.e((x-6,y-5,x-1,y-1),'#a7b8d0',None);a.p([(x-3,y-9),(x+1,y-6),(x+5,y-9),(x+4,y-4),(x,y-2)],'#34466e',None)
  leaf(a,48,26,12,-13,'#6d984f',6);return
 if name=='gather_mushrooms':
  for x,y,sz,c in [(30,43,1,'#915f3d'),(61,56,.82,'#a67b4c'),(52,29,.7,'#c18a57')]:a.r((x-5*sz,y,x+6*sz,y+31*sz),'#e6d4ad',O,1.2,2);a.e((x-20*sz,y-13*sz,x+20*sz,y+9*sz),c);a.arc((x-16*sz,y-10*sz,x+16*sz,y+5*sz),188,323,'#dfba80',2)
  return
 if name in ['gather_wild_garlic','gather_onion_wild']:
  white='garlic' in name
  for i in range(5):leaf(a,47,63,(i-2)*12,-46+(i%2)*5,'#658b4d' if white else '#6e9a61',6 if white else 3)
  if white:
   for x in (34,48,62):a.e((x-10,52,x+10,79),'#e8dfc7','#a58d79',1.4);a.l([(x,59),(x-2,73)],'#f7eed7',2)
  else:a.e((28,51,69,80),'#ae8250');a.arc((33,54,64,78),90,290,'#e5c18b',2)
  return
 if name in ['gather_branches','gather_sticks','gather_reed','gather_wild_flax']:
  for i in range(5):x=24+i*11;y=15+i*11%12;start=(49+(i-2)*3,80);a.l([start,(x,y+18),(x-3,y)],O,5 if name=='gather_branches' else 3);a.l([start,(x,y+18),(x-3,y)],'#a77a4b' if 'gather_branches'==name or 'sticks' in name else '#8c9b58',3 if 'branches' in name else 1.8)
   # specialized tips
  if name=='gather_branches':a.l([(41,54),(25,43),(20,31)],'#a77a4b',4);a.l([(63,48),(78,35)],'#a77a4b',4)
  if name=='gather_reed':
   for i in range(4):x=24+i*14;y=15+i*11%12;a.r((x-5,y-3,x+4,y+14),'#906a3f',O,1,3)
  if name=='gather_wild_flax':
   for i in range(5):x=21+i*11;y=15+i*11%12;flower(a,x,y,'#85a5d1','#dfc56b',5);leaf(a,47+(i-2)*3,60,(i-2)*9,-16,'#739b61',3)
  a.r((35,65,62,71),'#c5a16b',O,1,1);return
 if name=='gather_moss':
  a.p([(14,57),(24,38),(42,34),(56,28),(76,39),(84,63),(68,79),(27,78)],'#55764c')
  for i in range(39):x=21+i*19%55;y=42+i*7%28;a.e((x-5,y-4,x+6,y+5),['#6d8d45','#92a75e','#476c3d'][i%3],'#4b653a',.6)
  return
 raise ValueError(id)

ids=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {ITEMS} from './assets/catalogs/items/item-catalog.js'; console.log(JSON.stringify(Object.keys(ITEMS)));"],cwd=ROOT))
if len(sys.argv)>1:ids=[i for i in ids if i in sys.argv[1:]]
for id in ids:
 a=Art();rot=0
 if id in ['sword','greatsword','mace','warhammer','dagger','axe','greataxe','spear','halberd','shortbow','longbow','crossbow','bolt','arrow']:rot=weapons(a,id)
 elif id in ['river-fish','cooked-fish']:fish(a,id=='cooked-fish')
 elif id in ['fauna.rabbit-meat','fauna.roe-meat','fauna.raven-meat','dried-meat']:meat(a,id.split('.')[-1].split('-')[0])
 elif id in ['fauna.rabbit-hide','fauna.roe-hide']:hide(a,id=='fauna.rabbit-hide')
 elif id in ['cup','bowl','flour','grain']:vessel(a,id)
 elif id.startswith('nature.herb_'):herb(a,id)
 elif id.startswith('nature.'):gather(a,id)
 else:other(a,id)
 a.save(id,rot)
print(f'Generated {len(ids)} unique original PNG icons')
