"""Country outlines for the world map, from Natural Earth 110m (public domain).
usage: python3 -I tools/map.py path/to/ne_110m_admin_0_countries.geojson"""
import json,sys
W=json.load(open('assets/world.json',encoding='utf8'))
G=json.load(open(sys.argv[1],encoding='utf8'))
by={}
for f in G['features']:
    p=f['properties']
    for k in ('ISO_A2_EH','ISO_A2'):
        if p.get(k) and p[k]!='-99': by.setdefault(p[k],f); break
def pt(c): return (round((c[0]+180)/360*1000,1), round((90-c[1])/180*520*1.05-10,1))
def path(g):
    polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    out=''
    for poly in polys:
        r=[pt(c) for c in poly[0]]
        out+='M'+' '.join(f'{x:g},{y:g}' for x,y in r)+'Z'
    return out
shapes={};other=[]
names={c['iso']:c['n'] for c in W}
for iso,f in by.items():
    if iso in names: shapes[names[iso]]=path(f['geometry'])
for f in G['features']:
    p=f['properties']
    if (p.get('ISO_A2_EH') not in names) and p.get('CONTINENT')!='Antarctica': other.append(path(f['geometry']))
json.dump({'c':shapes,'o':''.join(other)},open('assets/shapes.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(shapes),'of',len(W),'countries have outlines; the rest show as dots')
