#!/usr/bin/env python3
"""Editable preprocessing illustrations, using only the Python standard library.

Run at the repository root:
  python assets/files/01000002/01000002-001.py
Tested on Python 3.14.7. Outputs figures 1-4 into assets/img/posts/01000002/.
Rerunning overwrites those SVGs; preserve manual edits first.
All scenes and vocabulary IDs are original teaching examples, not measurements,
a model tokenizer output, or screenshots. No network access is required.
"""
from pathlib import Path
from html import escape
import json

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'assets' / 'img' / 'posts' / '01000002'
INK = '#263445'
MUTED = '#647482'
BLUE = '#39769e'
ORANGE = '#b77b35'
GREEN = '#41856c'
PURPLE = '#7a67a5'
RED = '#b75d67'
PB = '#e7f0f7'
PO = '#fcf0df'
PG = '#e8f2ec'
PP = '#f0ebf7'
GRAY = '#f3f5f7'


def attrs(**kwargs):
  return ' '.join('{}="{}"'.format(k.replace('_', '-'), escape(str(v), quote=True))
                  for k, v in kwargs.items() if v is not None)


class Figure:
  def __init__(self, number, width, height, title, description):
    self.number = number
    self.parts = ['<svg xmlns="http://www.w3.org/2000/svg" {}>'.format(attrs(
      width=width, height=height, viewBox='0 0 {} {}'.format(width, height),
      role='img', aria_labelledby='title description')),
      '<title id="title">{}</title>'.format(escape(title)),
      '<desc id="description">{}</desc>'.format(escape(description)), '<defs>']
    for name, color in [('neutral', MUTED), ('blue', BLUE), ('orange', ORANGE),
                        ('green', GREEN), ('purple', PURPLE), ('red', RED)]:
      self.parts.append('<marker id="arrow-{}" markerWidth="10" markerHeight="10" '
        'refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse">'
        '<path d="M0 0L10 5L0 10Z" fill="{}"/></marker>'.format(name, color))
    self.parts.extend(['</defs>', '<rect width="{}" height="{}" fill="#ffffff"/>'.format(width, height),
      '<g font-family="Arial, Microsoft YaHei, sans-serif" fill="{}">'.format(INK)])

  def add(self, tag, **kwargs):
    self.parts.append('<{} {}/>'.format(tag, attrs(**kwargs)))

  def text(self, x, y, label, size=23, anchor='middle', weight=None, **kwargs):
    self.parts.append('<text {}>{}</text>'.format(attrs(x=x, y=y, font_size=size,
      text_anchor=anchor, font_weight=weight, **kwargs), escape(str(label))))

  def rect(self, x, y, w, h, fill='none', stroke=MUTED, sw=1.8, **kwargs):
    self.add('rect', x=x, y=y, width=w, height=h, fill=fill, stroke=stroke,
             stroke_width=sw, **kwargs)

  def path(self, d, color=MUTED, sw=2.4, fill='none', dash=None, marker=None, **kwargs):
    self.add('path', d=d, stroke=color, stroke_width=sw, fill=fill, stroke_dasharray=dash,
             marker_end='url(#arrow-{})'.format(marker) if marker else None,
             stroke_linecap='round', stroke_linejoin='round', **kwargs)

  def arrow(self, x1, y1, x2, y2, color=MUTED, marker='neutral', **kwargs):
    self.path('M{} {}L{} {}'.format(x1, y1, x2, y2), color=color, marker=marker, **kwargs)

  def panel(self, letter, title, x=45, y=48):
    self.text(x, y, letter+'.', size=28, weight=700, anchor='start')
    self.text(x+42, y, title, size=26, weight=500, anchor='start')

  def group(self, **kwargs):
    self.parts.append('<g {}>'.format(attrs(**kwargs)))

  def end(self):
    self.parts.append('</g>')

  def save(self):
    self.parts.extend(['</g>', '</svg>'])
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / '01000002-{:03d}.svg'.format(self.number)
    with path.open('w', encoding='utf-8', newline='\n') as stream:
      stream.write('\n'.join(self.parts)+'\n')
    return path


def figure1():
  f = Figure(1, 1180, 790, 'Fit on training data; reuse learned preprocessing',
    'Only training data enter fit. The learned preprocessing state is reused to transform '
    'training, validation and test data. Every cross-validation training fold must fit its own state.')
  f.panel('a', 'Learn preprocessing state')
  f.rect(70,105,220,76,fill=PB,stroke=BLUE)
  f.text(180,150,'Training data',size=26,weight=600)
  f.arrow(307,143,414,143,color=BLUE,marker='blue')
  f.rect(435,105,190,76,fill=PB,stroke=BLUE)
  f.text(530,150,'fit',size=30,weight=600)
  f.arrow(643,143,706,143,color=BLUE,marker='blue')
  f.rect(726,95,367,96,fill=PP,stroke=PURPLE)
  f.text(909,133,'Learned state',size=26,weight=600)
  f.text(909,167,'Imputation · scaling · vocabulary',size=19)
  f.text(532,223,'Training data only',size=21)
  f.path('M909 195V265H622V330',color=PURPLE,marker='purple',dash='7 5',id='state-to-transform')
  f.panel('b','Reuse the fitted state',y=300)
  f.rect(455,336,333,354,fill='#f8f6fb',stroke=PURPLE,sw=2.1)
  f.text(622,376,'transform',size=29,weight=600)
  for name,y,color,pale,marker in [('Train',444,BLUE,PB,'blue'),
                                 ('Validation',538,ORANGE,PO,'orange'),
                                 ('Test',632,GREEN,PG,'green')]:
    f.group(id='transform-'+name.lower())
    f.rect(70,y-31,220,62,fill=pale,stroke=color)
    f.text(180,y+8,name+' data',size=24)
    f.arrow(307,y,437,y,color=color,marker=marker)
    f.text(622,y+8,'Same fitted rules',size=23)
    f.arrow(805,y,885,y,color=color,marker=marker)
    f.rect(905,y-31,222,62,fill=pale,stroke=color)
    f.text(1016,y+8,'Processed '+name.lower(),size=22)
    f.end()
  f.text(590,744,'Cross-validation: refit separately inside each training fold',size=23)
  return f.save()


BOX = (25,45,105,115)
WIDTH, HEIGHT = 200,140
CAR = 'M25 80H38L47 45H82L99 80H105V104H25Z'


def flip_box(box, width):
  x1,y1,x2,y2 = box
  return width-x2,y1,width-x1,y2


def car(f, mask=False):
  f.path(CAR,fill=BLUE if not mask else '#7e9a86',color=BLUE if not mask else 'none',sw=1.5)
  for cx in [42,94]:
    f.add('circle',cx=cx,cy=105,r=10,fill=INK if not mask else '#7e9a86')
  if not mask:
    f.path('M45 78L52 52H61V78ZM66 52H79L92 78H66Z',fill='#d4e7f5',color='#d4e7f5',sw=1)
    for cx in [42,94]:f.add('circle',cx=cx,cy=105,r=4,fill='#dae3eb')
    f.path('M28 88H35M97 88H102',color='#f3d19b',sw=3)


def image_scene(f,x,y,flipped=False,mask=False):
  scale=2.15
  f.group(transform='translate({} {}) scale({})'.format(x,y,scale))
  f.rect(0,0,WIDTH,HEIGHT,fill='#eef3f7' if not mask else '#f3f5f7',stroke='#8b9caa',sw=0.8)
  if not mask:
    f.rect(0,118,WIDTH,22,fill='#dce3e7',stroke='none',sw=0)
    f.path('M0 126H200',color='#ffffff',sw=1.5,dash='9 8')
  f.group(transform='translate(200 0) scale(-1 1)' if flipped else None)
  car(f,mask=mask)
  f.end()
  if mask:
    f.text(178 if not flipped else 22,35,'0',size=14)
    f.text(65 if not flipped else 135,93,'1',size=16,weight=600)
  else:
    x1,y1,x2,y2 = flip_box(BOX,WIDTH) if flipped else BOX
    f.rect(x1,y1,x2-x1,y2-y1,stroke=ORANGE,sw=1.4,dash='4 2')
  f.end()


def figure2():
  result=flip_box(BOX,WIDTH)
  assert result==(95,45,175,115)
  assert flip_box(result,WIDTH)==BOX
  f=Figure(2,1180,920,'Synchronized image and annotation transforms',
    'An original synthetic car scene and segmentation mask are horizontally flipped together. '
    'For continuous edge coordinates, W=200 and H=140, the bounding box '
    '(25,45,105,115) becomes (95,45,175,115). Mask class IDs 0 and 1 are preserved.')
  f.panel('a','Original',45)
  f.panel('b','Horizontal flip',660)
  image_scene(f,55,106)
  image_scene(f,670,106,flipped=True)
  f.arrow(509,256,644,256)
  f.text(574,229,'Flip',size=23)
  f.text(270,78,'Image + bounding box',size=21)
  f.text(885,78,'Image + bounding box',size=21)
  f.text(270,452,'Box: (25, 45, 105, 115)',size=21)
  f.text(885,452,'Box: (95, 45, 175, 115)',size=21)
  f.text(270,498,'Segmentation mask',size=23)
  f.text(885,498,'Segmentation mask',size=23)
  image_scene(f,55,522,mask=True)
  image_scene(f,670,522,flipped=True,mask=True)
  f.arrow(509,672,644,672)
  f.text(574,645,'Same flip',size=21)
  f.text(590,857,"x′min = W − xmax   ·   x′max = W − xmin   ·   y′ = y",size=25)
  f.text(590,895,'W = 200 · H = 140 · mask IDs remain 0 / 1',size=21)
  return f.save()


TOKENS = ['[CLS]','小','马','住','在','北','京','[SEP]','[PAD]','[PAD]']
VOCAB = {'[PAD]':0,'[CLS]':1,'[SEP]':2,'小':11,'马':12,'住':13,'在':14,'北':15,'京':16}
IDS = [VOCAB[token] for token in TOKENS]
ATTENTION = [1]*8+[0]*2
NER = ['—','O','O','O','O','B-LOC','I-LOC','—','—','—']
LOSS = [-100,0,0,0,0,1,2,-100,-100,-100]


def figure3():
  assert len(TOKENS)==len(IDS)==len(ATTENTION)==len(NER)==len(LOSS)==10
  assert [token for token,mask in zip(TOKENS,ATTENTION) if mask==0]==['[PAD]','[PAD]']
  assert all(LOSS[i]==-100 for i in [0,7,8,9])
  f=Figure(3,1220,760,'Text tokens, IDs, padding and aligned entity targets',
    'The Chinese example means a pony lives in Beijing. A toy character-sized subword '
    'vocabulary illustrates IDs, padding and attention masks. It is not a pretrained '
    'tokenizer output. Beijing is tagged B-LOC/I-LOC; special and padding tokens have '
    'loss target -100 under the illustrated PyTorch convention.')
  f.panel('a','Tokens and model inputs')
  f.text(55,101,'Example text:',size=23,anchor='start')
  f.text(226,101,'小马住在北京',size=27,anchor='start',id='literal-chinese-example')
  f.text(55,141,'Toy vocabulary · character-sized subword units',size=20,anchor='start')
  left,cell=277,87
  def row(y,label,values,kind):
    f.text(245,y+33,label,size=22,anchor='end')
    for i,value in enumerate(values):
      if i>=8:fill,stroke=GRAY,'#a8b5bf'
      elif kind in ('ner','loss') and i in (5,6):fill,stroke=PG,GREEN
      elif i in (0,7):fill,stroke=PP,PURPLE
      else:fill,stroke=PB,BLUE
      f.rect(left+i*cell,y,cell-3,53,fill=fill,stroke=stroke,sw=1.4)
      f.text(left+i*cell+(cell-3)/2,y+34,value,size=19 if len(str(value))>4 else 23)
  row(183,'Tokens',TOKENS,'tokens')
  row(258,'input_ids',IDS,'ids')
  row(333,'attention_mask',ATTENTION,'attention')
  f.panel('b','Aligned entity targets',y=466)
  row(506,'Entity label',NER,'ner')
  row(581,'Loss target',LOSS,'loss')
  f.rect(277+5*cell,666,24,18,fill=PG,stroke=GREEN)
  f.text(277+5*cell+36,682,'Location entity',size=20,anchor='start')
  f.text(55,719,'Label IDs: O = 0 · B-LOC = 1 · I-LOC = 2    |    −100: ignore in loss',size=21,anchor='start')
  return f.save()


def window_validity(origin,inputs,targets):
  return max(inputs)<=origin and min(targets)>origin


def figure4():
  x0,step=240,14
  windows=[(36,list(range(13,37)),list(range(37,43))),
           (48,list(range(25,49)),list(range(49,55)))]
  for origin,inputs,targets in windows:
    assert len(inputs)==24 and len(targets)==6
    assert window_validity(origin,inputs,targets)
  assert not window_validity(48,list(range(25,48))+[49],list(range(49,55)))
  f=Figure(4,1180,940,'Time windows and forecast boundaries',
    'Hourly data are split into training hours 1-36, validation 37-48, and testing 49-60. '
    'Two examples use 24 known hours to predict the next 6. At origin 48, validation '
    'hours 37-48 are known history. Future observed targets may not be inputs. '
    'This assumes rolling-origin evaluation where observations arrive over time.')
  f.panel('a','Chronological split')
  for start,end,fill,stroke,label in [(1,36,PB,BLUE,'Train: 1–36'),
                                    (37,48,PO,ORANGE,'Validation: 37–48'),
                                    (49,60,PG,GREEN,'Test: 49–60')]:
    x=x0+(start-1)*step
    f.rect(x,88,(end-start+1)*step,48,fill=fill,stroke=stroke)
    f.text(x+(end-start+1)*step/2,119,label,size=20)
  f.arrow(x0,161,1098,161)
  f.text(1113,219,'Hour',size=20,anchor='end')
  for value in [1,12,24,36,48,60]:
    f.text(x0+(value-0.5)*step,190,value,size=17)
  f.panel('b','24-hour input → 6-hour target',y=261)
  for row,(origin,inputs,targets) in enumerate(windows):
    y=319+row*170
    f.text(212,y+29,'Validation' if row==0 else 'Test',size=23,anchor='end')
    for hour in range(1,61):
      if hour in inputs: fill,stroke=PB,BLUE
      elif hour in targets: fill,stroke=PO,ORANGE
      else: fill,stroke=GRAY,'#d7dfe6'
      f.rect(x0+(hour-1)*step,y,step-0.8,44,fill=fill,stroke=stroke,sw=0.7)
    px=x0+origin*step-0.4
    f.path('M{} {}V{}'.format(px,y-20,y+57),color=INK,dash='5 4',sw=1.7)
    f.text(px,y-30,'Origin = '+str(origin),size=20)
    f.text(x0+(min(inputs)-1+12)*step,y+79,'Known history: {}–{}'.format(min(inputs),max(inputs)),size=20)
    f.text(x0+(origin+3)*step,y+111,'Target: {}–{}'.format(min(targets),max(targets)),size=20)
  f.panel('c','Information available at the forecast origin',y=701)
  f.rect(67,750,309,64,fill=PB,stroke=BLUE)
  f.text(221,789,'Observed history ≤ t',size=23)
  f.arrow(395,782,497,782,color=GREEN,marker='green')
  f.rect(519,750,178,64,fill=PG,stroke=GREEN)
  f.text(608,789,'Model input',size=24)
  f.rect(844,750,269,64,fill='#f8edf0',stroke=RED)
  f.text(978,789,'Future targets > t',size=23)
  f.arrow(826,782,716,782,color=RED,marker='red',dash='7 5')
  f.path('M759 769L783 795M783 769L759 795',color=RED,sw=3.1)
  f.text(771,849,'Leakage',size=21)
  f.text(590,904,'Rolling-origin evaluation · previously observed validation values may become history',size=21)
  return f.save()


def main():
  for function in [figure1,figure2,figure3,figure4]:
    print(function().relative_to(ROOT))
  print(json.dumps({'original_box':BOX,'flipped_box':flip_box(BOX,WIDTH),
                    'toy_input_ids':IDS,'attention_mask':ATTENTION,'loss_targets':LOSS,
                    'validation_window':{'origin':36,'input':[13,36],'target':[37,42]},
                    'test_window':{'origin':48,'input':[25,48],'target':[49,54]}},ensure_ascii=False,indent=2))


if __name__=='__main__':
  main()
