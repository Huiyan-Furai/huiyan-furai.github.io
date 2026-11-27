#!/usr/bin/env python3
"""Original editable illustrations for the Chinese ML introduction, figures 4-13.

Run from the repository root:
  python assets/files/01000001/01000001-001.py
Dependencies: numpy and scikit-learn. Tested: Python 3.8.18, numpy 1.24.3,
scikit-learn 1.3.0. Numerical figures use synthetic data, never research results.
Existing output SVGs are regenerated; preserve manual edits before rerunning.
"""
from pathlib import Path
from html import escape
import math
import json
import os

# Limit numerical worker threads for this small reproducible example on Windows.
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('LOKY_MAX_CPU_COUNT', '1')

import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.decomposition import PCA

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'assets' / 'img' / 'posts' / '01000001'
INK = '#263445'
MUTED = '#617180'
BLUE = '#39769e'
ORANGE = '#b77b35'
GREEN = '#41856c'
PURPLE = '#7a67a5'
RED = '#b75d67'
PALE_BLUE = '#e7f0f7'
PALE_ORANGE = '#fcf0df'
PALE_GREEN = '#e8f2ec'
PALE_PURPLE = '#f0ebf7'
GRID = '#e5eaf0'
COLORS = [BLUE, ORANGE, GREEN, PURPLE, RED]


def attrs(**kw):
  return ' '.join('{}="{}"'.format(k.replace('_', '-'), escape(str(v), quote=True))
                  for k, v in kw.items() if v is not None)


class Figure:
  def __init__(self, number, width, height, title, desc):
    self.number, self.width, self.height = number, width, height
    self.parts = ['<svg xmlns="http://www.w3.org/2000/svg" {}>'.format(attrs(
      width=width, height=height, viewBox='0 0 {} {}'.format(width, height),
      role='img', aria_labelledby='title description')),
      '<title id="title">{}</title>'.format(escape(title)),
      '<desc id="description">{}</desc>'.format(escape(desc)),
      '<defs>']
    for name, color in [('neutral', MUTED), ('blue', BLUE), ('orange', ORANGE),
                        ('green', GREEN), ('purple', PURPLE), ('red', RED)]:
      self.parts.append('<marker id="arrow-{}" markerWidth="10" markerHeight="10" '
                        'refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse">'
                        '<path d="M0 0L10 5L0 10Z" fill="{}"/></marker>'.format(name, color))
    self.parts.extend(['</defs>', '<rect width="{}" height="{}" fill="#ffffff"/>'.format(width, height),
                       '<g font-family="Arial, Helvetica, sans-serif" fill="{}">'.format(INK)])

  def add(self, tag, **kw):
    self.parts.append('<{} {}/>'.format(tag, attrs(**kw)))

  def group(self, name):
    self.parts.append('<g id="{}">'.format(escape(name, quote=True)))

  def end(self):
    self.parts.append('</g>')

  def text(self, x, y, label, size=22, anchor='middle', weight=None, color=INK, **kw):
    self.parts.append('<text {}>{}</text>'.format(attrs(x=x, y=y, font_size=size,
      text_anchor=anchor, font_weight=weight, fill=color, **kw), escape(str(label))))

  def lines(self, x, y, labels, size=22, gap=29, **kw):
    for i, label in enumerate(labels):
      self.text(x, y + i * gap, label, size=size, **kw)

  def rect(self, x, y, w, h, fill='none', stroke=MUTED, sw=1.8, **kw):
    self.add('rect', x=x, y=y, width=w, height=h, fill=fill, stroke=stroke, stroke_width=sw, **kw)

  def circle(self, x, y, r=5, fill=BLUE, stroke='#ffffff', sw=1, **kw):
    self.add('circle', cx=round(float(x), 3), cy=round(float(y), 3), r=r,
             fill=fill, stroke=stroke, stroke_width=sw, **kw)

  def path(self, d, color=MUTED, sw=2.3, fill='none', dash=None, marker=None, **kw):
    self.add('path', d=d, stroke=color, stroke_width=sw, fill=fill,
             stroke_dasharray=dash, marker_end='url(#arrow-{})'.format(marker) if marker else None,
             stroke_linejoin='round', stroke_linecap='round', **kw)

  def arrow(self, x1, y1, x2, y2, color=MUTED, marker='neutral', dash=None):
    self.path('M{} {}L{} {}'.format(x1, y1, x2, y2), color=color, marker=marker, dash=dash)

  def panel(self, letter, title, x, y=48):
    self.text(x, y, letter + '.', size=27, weight=700, anchor='start')
    self.text(x + 40, y, title, size=25, weight=500, anchor='start')

  def save(self):
    self.parts.extend(['</g>', '</svg>'])
    path = OUT / '01000001-{:03d}.svg'.format(self.number)
    with path.open('w', encoding='utf-8', newline='\n') as stream:
      stream.write('\n'.join(self.parts) + '\n')
    return path


def axes(f, x, y, w, h, xlabel, ylabel, xmin=0, xmax=1, ymin=0, ymax=1, ticks=False):
  # x,y are the upper-left corner; returned mapping preserves Cartesian axes.
  f.path('M{} {}V{}H{}'.format(x, y, y+h, x+w), color=MUTED, sw=1.6)
  f.text(x+w/2, y+h+48, xlabel, size=21)
  f.text(x-48, y+h/2, ylabel, size=21, transform='rotate(-90 {} {})'.format(x-48, y+h/2))
  if ticks:
    for value in np.linspace(xmin, xmax, 5):
      px = x + (value-xmin)/(xmax-xmin)*w
      f.path('M{} {}v6'.format(px,y+h),sw=1.2)
      f.text(px,y+h+25,'{:g}'.format(value),size=16)
    for value in np.linspace(ymin, ymax, 5):
      py = y+h-(value-ymin)/(ymax-ymin)*h
      f.path('M{} {}h-6'.format(x,py),sw=1.2)
      f.text(x-12,py+5,'{:g}'.format(value),size=16,anchor='end')
  return lambda a,b: (x+(a-xmin)/(xmax-xmin)*w, y+h-(b-ymin)/(ymax-ymin)*h)


def polyline(f, points, **kw):
  f.path('M' + 'L'.join('{:.3f} {:.3f}'.format(float(x),float(y)) for x,y in points), **kw)


def tiny_network(f, cx, cy, scale=1):
  columns = [(-43, [-30,0,30]), (0, [-45,-15,15,45]), (43, [-20,20])]
  for (xa,ys),(xb,zs) in zip(columns,columns[1:]):
    for ya in ys:
      for yb in zs:
        f.path('M{} {}L{} {}'.format(cx+xa*scale,cy+ya*scale,cx+xb*scale,cy+yb*scale),
               color='#a2b7c9',sw=1.5)
  for x,ys in columns:
    for y in ys:
      f.circle(cx+x*scale,cy+y*scale,r=7*scale,fill=PALE_BLUE,stroke=BLUE,sw=1.8)


def figure04():
  f = Figure(4,1040,500,'Reinforcement learning interaction',
    'The agent sends action a_t to the environment. The environment returns next state s_(t+1) and reward r_(t+1). A small grid represents an illustrative navigation environment.')
  f.group('agent')
  f.add('ellipse',cx=250,cy=265,rx=112,ry=95,fill=PALE_BLUE,stroke=BLUE,stroke_width=2)
  tiny_network(f,250,242,0.9)
  f.text(250,322,'Agent',size=26,weight=600)
  f.end()
  f.group('environment')
  f.rect(686,162,208,190,fill='#f5f7f8',stroke=MUTED)
  for i in range(4):
    for j in range(3):
      f.rect(718+i*35,180+j*35,35,35,fill='#ffffff',stroke='#b9c5cc',sw=1)
  f.rect(753,215,35,35,fill='#d7dfe6',stroke='none')
  f.circle(735,268,10,fill=BLUE,stroke='none')
  f.path('M841 189L844 198L854 198L846 204L849 214L841 208L833 214L836 204L828 198L838 198Z',
         fill='#e7c372',color=ORANGE,sw=1.2)
  f.text(790,325,'Environment',size=25,weight=600)
  f.end()
  f.path('M250 166V100H790V156',color=BLUE,marker='blue')
  f.text(520,78,'Action aₜ',size=25)
  f.path('M684 262H370',marker='neutral')
  f.text(520,239,'Next state sₜ₊₁',size=24)
  f.path('M790 357V410H250V365',color=ORANGE,marker='orange')
  f.text(520,449,'Reward rₜ₊₁',size=25)
  return f.save()


def figure05():
  f = Figure(5,1120,760,'Learning signals and combinations',
    'Four panels illustrate labels, unlabeled samples, self-constructed targets and reward. Two lower chains illustrate self-supervised pretraining followed by supervised fine-tuning, and supervised learning followed by reinforcement learning.')
  f.panel('a','Labels',45)
  f.panel('b','Unlabeled data',590)
  for i in range(3):
    y=98+i*44
    f.rect(76,y-19,55,28,fill=PALE_BLUE,stroke=BLUE)
    f.text(103,y+2,'x'+str(i+1),size=19)
    f.arrow(148,y-4,191,y-4)
    f.text(230,y+3,['Cat','Dog','Cat'][i],size=21)
  points = [(647,104),(692,88),(715,129),(650,157),(683,177),(732,185),(775,130),(797,173)]
  for x,y in points: f.circle(x,y,7,fill='#899aa8')
  f.text(892,141,'Structure',size=22)
  f.text(892,171,'without labels',size=20)
  f.panel('c','Constructed targets',45,291)
  f.rect(76,326,108,46,fill=PALE_BLUE,stroke=BLUE)
  f.text(130,357,'A [mask] runs',size=17)
  f.arrow(201,349,249,349)
  f.text(312,357,'pony',size=25,weight=600)
  f.text(244,412,'Target comes from the original data',size=20)
  f.panel('d','Reward',590,291)
  f.circle(659,349,28,fill=PALE_BLUE,stroke=BLUE,sw=2)
  f.text(659,357,'π',size=27)
  f.arrow(706,349,765,349)
  f.rect(787,325,83,48,fill='#f5f7f8',stroke=MUTED)
  f.text(829,356,'Act',size=22)
  f.arrow(888,349,938,349,color=ORANGE,marker='orange')
  f.text(988,357,'+1',size=29,weight=600)
  f.text(822,412,'Feedback after interaction',size=20)
  f.panel('e','Staged combinations',45,506)
  f.rect(75,546,390,60,fill=PALE_PURPLE,stroke=PURPLE)
  f.text(270,584,'Self-supervised pretraining',size=23)
  f.arrow(487,576,583,576)
  f.rect(608,546,390,60,fill=PALE_BLUE,stroke=BLUE)
  f.text(803,584,'Supervised fine-tuning',size=23)
  f.rect(75,647,390,60,fill=PALE_BLUE,stroke=BLUE)
  f.text(270,685,'Supervised learning',size=23)
  f.arrow(487,677,583,677)
  f.rect(608,647,390,60,fill=PALE_ORANGE,stroke=ORANGE)
  f.text(803,685,'Reinforcement learning',size=23)
  return f.save()


def figure06():
  f=Figure(6,1100,500,'Classification and regression',
    'Synthetic classification points separated by an illustrative linear decision boundary, and synthetic continuous targets with an ordinary least-squares fit. These are teaching examples, not experimental evidence.')
  f.panel('a','Classification',46)
  f.panel('b','Regression',586)
  a=axes(f,106,102,365,265,'Feature 1','Feature 2',-2,2,-2,2)
  f.path('M{} {}L{} {}L{} {}L{} {}Z'.format(*a(-2,-2),*a(-2,2),*a(2,2),*a(2,-2)),
         fill='#f6f9fb',color='none',sw=0)
  rng=np.random.RandomState(6)
  for label,center in [(0,[-0.85,-0.8]),(1,[0.85,0.8])]:
    for x,y in rng.normal(center,[0.34,0.36],size=(22,2)):
      px,py=a(x,y)
      if label==0: f.circle(px,py,5.5,fill=BLUE)
      else: f.path('M{} {}l6 10h-12Z'.format(px,py-6),fill=ORANGE,color='#ffffff',sw=0.8)
  polyline(f,[a(-1.7,1.7),a(1.7,-1.7)],color=PURPLE,dash='7 5')
  f.text(380,94,'Decision boundary',size=18)
  b=axes(f,650,102,365,265,'Input x','Target y',0,10,0,10)
  xs=np.linspace(0.4,9.5,28)
  ys=1+0.72*xs+rng.normal(0,0.65,len(xs))
  for x,y in zip(xs,ys):
    px,py=b(x,y);f.circle(px,py,5.5,fill=BLUE)
  fit=np.polyfit(xs,ys,1)
  polyline(f,[b(x,np.polyval(fit,x)) for x in [0,10]],color=ORANGE,sw=3)
  f.circle(151,443,6,fill=BLUE);f.text(170,450,'Class A',size=19,anchor='start')
  f.path('M292 437l6 11h-12Z',color=ORANGE,fill=ORANGE)
  f.text(310,450,'Class B',size=19,anchor='start')
  f.text(824,450,'Continuous-value prediction',size=20)
  return f.save()


def clustering_data():
  rng=np.random.RandomState(7)
  theta=np.linspace(0,2*np.pi,100,endpoint=False)
  outer=np.c_[2.1*np.cos(theta),2.1*np.sin(theta)]+rng.normal(0,0.045,(100,2))
  inner=rng.normal(0,0.24,(48,2))
  noise=np.array([[-2.9,-2.8],[2.9,2.8],[-2.85,2.7],[2.85,-2.65],[0,3.05]])
  return np.vstack([outer,inner,noise])


def figure07():
  data=clustering_data()
  km=KMeans(n_clusters=2,n_init=20,random_state=7).fit(data)
  db=DBSCAN(eps=0.42,min_samples=5,metric='euclidean').fit(data)
  labels=db.labels_
  groups=len(set(labels)-{-1})
  noise=int((labels==-1).sum())
  assert groups==2 and noise==5, (groups,noise)
  f=Figure(7,1320,555,'Clustering on the same synthetic samples',
    'Identical 153 two-dimensional points shown as raw data, K-means with k=2, and DBSCAN with eps=0.42 and min_samples=5. DBSCAN finds two clusters and five noise points. Cluster indices are not semantic class labels.')
  for i,(letter,title,assigned) in enumerate([('a','Input data',None),('b','K-means',km.labels_),('c','DBSCAN',labels)]):
    left=30+440*i
    f.panel(letter,title,left)
    mapping=axes(f,left+63,102,325,320,'Feature 1','Feature 2',-3.3,3.3,-3.3,3.3)
    for n,(x,y) in enumerate(data):
      px,py=mapping(x,y)
      if assigned is not None and assigned[n]==-1:
        f.path('M{} {}l7 7m-7 0l7-7'.format(px-3.5,py-3.5),color=MUTED,sw=1.7)
      else:
        f.circle(px,py,3.8,fill='#899aa8' if assigned is None else COLORS[int(assigned[n])],sw=0.6)
    if i==0: f.text(left+220,504,'n = 153 · synthetic data',size=19)
    if i==1:
      for x,y in km.cluster_centers_:
        px,py=mapping(x,y)
        f.path('M{} {}h16m-8-8v16'.format(px-8,py),color=INK,sw=2.3)
      f.text(left+220,504,'k = 2 · + centroids',size=19)
      f.text(left+220,532,'seed = 7 · n_init = 20',size=17)
    if i==2:
      f.text(left+220,504,'ε = 0.42 · min_samples = 5',size=19)
      f.text(left+220,532,'× noise (5 points)',size=17)
  return f.save(), {'samples':len(data),'dbscan_clusters':groups,'noise':noise,
                    'kmeans_inertia':float(km.inertia_)}


def figure08():
  rng=np.random.RandomState(8)
  base=np.linspace(-2.2,2.2,23)
  data=np.c_[base,0.72*base+rng.normal(0,0.29,len(base))]
  pca=PCA(n_components=1).fit(data)
  vector=pca.components_[0]
  if vector[0]<0: vector=-vector
  center=data.mean(axis=0)
  scores=(data-center).dot(vector)
  projected=center+scores[:,None]*vector
  residuals=data-projected
  assert np.max(np.abs(residuals.dot(vector)))<1e-10
  f=Figure(8,1100,560,'Principal component projection',
    'Synthetic two-dimensional points are orthogonally projected onto the first principal component computed from the centered data. Their one-dimensional scores are shown on the right.')
  f.panel('a','Projection onto PC1',45)
  f.panel('b','One-dimensional scores',638)
  a=axes(f,111,109,328,328,'Feature 1','Feature 2',-2.8,2.8,-2.8,2.8)
  # Distances use equal scale in data coordinates; this panel has equal pixels/unit.
  extent=3
  endpoints=[center-extent*vector,center+extent*vector]
  polyline(f,[a(*p) for p in endpoints],color=PURPLE,sw=2.8,marker='purple')
  for point,projection in zip(data,projected):
    polyline(f,[a(*point),a(*projection)],color='#b6c1ca',sw=1.2,dash='3 4')
    px,py=a(*point);f.circle(px,py,5.2,fill=BLUE)
    px,py=a(*projection);f.circle(px,py,3.6,fill=ORANGE,sw=0.6)
  f.text(464,149,'PC1',size=20,weight=600)
  f.arrow(541,270,608,270)
  f.path('M668 270H1010',color=PURPLE,sw=2,marker='purple')
  for score in scores:
    px=839+score/3.2*155
    f.path('M{} 259v22'.format(px),color=ORANGE,sw=2.4)
  f.path('M839 247v46',color=MUTED,sw=1.3)
  f.text(839,321,'0',size=18)
  f.text(839,359,'PC1 score',size=22)
  f.text(839,396,'z = (x − μ) · v₁',size=23)
  f.circle(252,514,5.5,fill=BLUE);f.text(267,521,'Original',size=19,anchor='start')
  f.circle(410,514,5,fill=ORANGE);f.text(425,521,'Projection',size=19,anchor='start')
  return f.save(), {'explained_variance_ratio':float(pca.explained_variance_ratio_[0]),
                    'pc1':vector.tolist(),'mean':center.tolist(),'samples':len(data)}


def figure09():
  f=Figure(9,1120,520,'Expanding-window time-series validation',
    'Three expanding-window folds use observations 1-6, 1-9, and 1-12 for training and the next three steps for validation. Dashed lines mark forecast origins. Gray future observations are unavailable in that fold.')
  x0=260;step=45
  f.text(175,51,'Fold',size=22)
  for t in range(1,19):f.text(x0+(t-0.5)*step,51,str(t),size=18)
  for row,end in enumerate([6,9,12]):
    y=100+row*115
    f.text(115,y+30,str(row+1),size=24,weight=600)
    for t in range(18):
      color,stroke=(PALE_BLUE,BLUE) if t<end else ((PALE_ORANGE,ORANGE) if t<end+3 else ('#f4f6f8','#d1dae1'))
      f.rect(x0+t*step,y,step-2,46,fill=color,stroke=stroke,sw=1)
    origin=x0+end*step-1
    f.path('M{} {}v76'.format(origin,y-15),color=INK,sw=1.5,dash='4 4')
    f.text(origin,y+89,'Forecast origin',size=18)
  f.arrow(x0,433,1082,433)
  f.text(1090,468,'Time',size=21,anchor='end')
  for x,color,stroke,label in [(260,PALE_BLUE,BLUE,'Past: train'),(530,PALE_ORANGE,ORANGE,'Next: validate'),(825,'#f4f6f8','#d1dae1','Later: unavailable')]:
    f.rect(x,478,24,18,fill=color,stroke=stroke)
    f.text(x+34,494,label,size=18,anchor='start')
  return f.save()


def figure10():
  f=Figure(10,1120,455,'Progressive denoising schematic',
    'Four synthetic pixel grids illustrate noisy to clean images. The sequence is a handcrafted conceptual interpolation, not a model inference, experiment, or Pony Diffusion output.')
  rng=np.random.RandomState(10)
  n=16
  yy,xx=np.mgrid[:n,:n]
  mask=((xx-7.5)**2/28+(yy-8.5)**2/23<=1)
  mask|=((yy>=3)&(yy<=7)&(xx>=3)&(xx<=6)&(xx-3<=yy-3))
  mask|=((yy>=3)&(yy<=7)&(xx>=9)&(xx<=12)&(12-xx<=yy-3))
  clean=np.full((n,n,3),[239,244,248],dtype=float)
  clean[mask]=[228,194,141]
  clean[7,5]=clean[7,10]=[48,64,80]
  clean[10,7:9]=[75,73,70]
  noise=rng.uniform(25,245,(n,n,3))
  for i,(letter,title,amount) in enumerate([('a','Noisy',1),('b','Denoising',0.68),('c','Denoising',0.3),('d','Clean',0)]):
    left=35+i*277
    f.panel(letter,title,left)
    image=np.rint((1-amount)*clean+amount*noise).astype(int)
    f.group('denoising-stage-'+str(i))
    for y in range(n):
      for x in range(n):
        color='#{:02x}{:02x}{:02x}'.format(*image[y,x])
        f.rect(left+x*12,100+y*12,12.1,12.1,fill=color,stroke='none',sw=0)
    f.rect(left,100,192,192,stroke='#9aaab7',sw=1)
    f.end()
    if i<3:f.arrow(left+210,196,left+254,196)
  f.text(560,361,'Repeated denoising steps',size=25,weight=600)
  f.text(560,408,'Conceptual illustration · not model-generated output',size=20)
  return f.save()


def figure11():
  f=Figure(11,1120,590,'Neural network training cycle',
    'Forward data flow connects input, a parameterized model, predictions and loss, with targets also feeding the loss. Backpropagation computes gradients; an SGD optimizer then updates the model parameters.')
  # Forward computation.
  for cx in [108,556]:
    for j,value in enumerate(([0.2,0.7,0.4] if cx==108 else [0.8,0.2])):
      f.rect(cx-28,171+j*34,56,28,fill=PALE_BLUE,stroke=BLUE)
      f.text(cx,191+j*34,str(value),size=19)
  f.text(108,316,'Input x',size=23)
  f.arrow(155,217,236,217,color=BLUE,marker='blue')
  f.group('parameterized-model');tiny_network(f,335,217,1.25);f.end()
  f.text(335,316,'Model fθ',size=23)
  f.arrow(411,217,505,217,color=BLUE,marker='blue')
  f.text(556,316,'Prediction ŷ',size=23)
  f.arrow(609,217,696,217,color=BLUE,marker='blue')
  f.add('ellipse',cx=787,cy=217,rx=71,ry=51,fill=PALE_ORANGE,stroke=ORANGE,stroke_width=2)
  f.text(787,225,'L(ŷ, y)',size=25)
  f.text(903,266,'Loss',size=23)
  f.rect(733,64,108,44,fill='#f5f7f8',stroke=MUTED)
  f.text(787,93,'Target y',size=22)
  f.arrow(787,118,787,157,color=BLUE,marker='blue')
  f.path('M787 276V398H639',color=PURPLE,marker='purple',dash='8 5')
  f.rect(405,357,230,86,fill=PALE_PURPLE,stroke=PURPLE)
  f.text(520,390,'Backpropagation',size=24,weight=600)
  f.text(520,421,'Compute ∇θL',size=23)
  f.arrow(393,400,313,400,color=PURPLE,marker='purple',dash='8 5')
  f.rect(93,357,216,86,fill=PALE_GREEN,stroke=GREEN)
  f.text(201,390,'Optimizer',size=24,weight=600)
  f.text(201,421,'SGD update',size=22)
  f.path('M201 444V490H45V120H335V148',color=GREEN,marker='green')
  f.text(545,502,'θ ← θ − η∇θL',size=26)
  f.text(553,47,'Forward computation',size=23)
  f.text(1000,367,'One batch',size=21)
  f.text(1000,397,'Repeat',size=21)
  f.path('M75 552H130',color=BLUE,marker='blue');f.text(146,559,'Data flow',size=19,anchor='start')
  f.path('M358 552H413',color=PURPLE,marker='purple',dash='8 5');f.text(429,559,'Gradients',size=19,anchor='start')
  f.path('M690 552H745',color=GREEN,marker='green');f.text(761,559,'Parameter update',size=19,anchor='start')
  return f.save()


def figure12():
  f=Figure(12,1230,590,'Binary confusion matrix, precision and recall',
    'Actual classes are rows and predicted classes are columns. A synthetic matrix has TP=40, FN=10, FP=5, TN=45. Precision highlights the predicted-positive column, and recall highlights the actual-positive row.')
  values=[('TP',40),('FN',10),('FP',5),('TN',45)]
  for i,(letter,title) in enumerate([('a','Confusion matrix'),('b','Precision'),('c','Recall')]):
    left=20+i*410
    f.panel(letter,title,left)
    cx=left+130;top=167;cell=111
    f.text(cx+cell,109,'Predicted',size=21)
    f.text(cx+cell/2,143,'Positive',size=19)
    f.text(cx+1.5*cell,143,'Negative',size=19)
    f.text(left+35,top+cell,'Actual',size=20,transform='rotate(-90 {} {})'.format(left+35,top+cell))
    f.text(cx-13,top+cell/2+7,'Positive',size=17,anchor='end')
    f.text(cx-13,top+1.5*cell+7,'Negative',size=17,anchor='end')
    for j,(name,value) in enumerate(values):
      row,col=divmod(j,2)
      highlight=(i==0 and j==0) or (i==1 and col==0) or (i==2 and row==0)
      color=PALE_BLUE if highlight else '#f5f7f8'
      stroke=BLUE if highlight else '#b8c5ce'
      f.rect(cx+col*cell,top+row*cell,cell,cell,fill=color,stroke=stroke,sw=2)
      f.text(cx+(col+0.5)*cell,top+(row+0.5)*cell-5,name,size=25,weight=600)
      f.text(cx+(col+0.5)*cell,top+(row+0.5)*cell+28,value,size=24)
    if i==0:
      f.text(left+222,452,'n = 100 · synthetic counts',size=19)
      f.text(left+222,487,'TP / FP / TN / FN',size=20)
    elif i==1:
      f.text(left+222,451,'TP / (TP + FP)',size=25)
      f.text(left+222,488,'40 / 45 ≈ 0.889',size=22)
      f.text(left+222,535,'Among predicted positives',size=19)
    else:
      f.text(left+222,451,'TP / (TP + FN)',size=25)
      f.text(left+222,488,'40 / 50 = 0.800',size=22)
      f.text(left+222,535,'Among actual positives',size=19)
  return f.save()


def figure13():
  f=Figure(13,1040,550,'Illustrative training and validation losses',
    'Analytic teaching curves show training loss decreasing and validation loss decreasing then increasing. The shaded region begins at the minimum validation loss. Not a measured experiment.')
  a=axes(f,112,90,810,340,'Training epoch','Loss',0,100,0,1.2,ticks=True)
  epochs=np.arange(1,101)
  train=0.86*np.exp(-epochs/21)+0.09
  val=0.75*np.exp(-epochs/17)+0.22+0.000075*(epochs-15)**2
  best=int(np.argmin(val))
  xb,_=a(epochs[best],0)
  f.rect(xb,90,922-xb,340,fill='#fcf1ed',stroke='none')
  for loss in [0.3,0.6,0.9]:
    p,q=a(0,loss),a(100,loss);polyline(f,[p,q],color=GRID,sw=1)
  polyline(f,[a(x,y) for x,y in zip(epochs,train)],color=BLUE,sw=3)
  polyline(f,[a(x,y) for x,y in zip(epochs,val)],color=ORANGE,sw=3,dash='9 5')
  f.path('M{} 90V430'.format(xb),color=MUTED,sw=1.4,dash='4 5')
  bx,by=a(epochs[best],val[best]);f.circle(bx,by,6.2,fill=ORANGE)
  f.text(xb+16,78,'Minimum validation loss',size=20,anchor='start')
  f.text(740,140,'Overfitting',size=25,weight=600)
  f.path('M160 32H209',color=BLUE,sw=3);f.text(224,39,'Training',size=21,anchor='start')
  f.path('M400 32H449',color=ORANGE,sw=3,dash='8 5');f.text(464,39,'Validation',size=21,anchor='start')
  f.text(520,532,'Illustrative curves · not experimental measurements',size=20)
  return f.save(), {'illustrative_best_epoch':int(epochs[best])}


def main():
  OUT.mkdir(parents=True,exist_ok=True)
  outputs=[]
  for function in [figure04,figure05,figure06]: outputs.append(function())
  path,clustering=figure07();outputs.append(path)
  path,pca=figure08();outputs.append(path)
  for function in [figure09,figure10,figure11,figure12]:outputs.append(function())
  path,loss=figure13();outputs.append(path)
  print(json.dumps({'clustering':clustering,'pca':pca,'loss':loss},indent=2))
  for path in outputs: print(path.relative_to(ROOT))


if __name__=='__main__':
  main()
