"""Import supplied blog DOCX files and matching images without rewriting their content."""
import argparse, io, json, re, zipfile
from pathlib import Path
from html import escape
from html.parser import HTMLParser
import xml.etree.ElementTree as ET
from PIL import Image

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
ROOT = Path(__file__).resolve().parents[1]
ORDER = ['How to Choose', 'Corporate Security', 'Best Security', 'Benefits of Hiring', 'Professional Apartment', 'Reliable Housekeeping', 'Top Facility', 'Top Security', 'Why Personal']
CATEGORIES = ['Site Security', 'Corporate Security', 'Site Security', 'Armed Security', 'Residential Security', 'Housekeeping', 'Facility Management', 'Corporate Security', 'Personal Security']
def text(el):
    return ''.join(x.text or '' if x.tag == W+'t' else '\t' if x.tag == W+'tab' else '\n' for x in el.iter() if x.tag in [W+'t', W+'tab', W+'br'])
class TextReader(HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]; self.links=[]
    def handle_data(self, data): self.parts.append(data)
    def handle_starttag(self, tag, attrs):
        if tag=='a': self.links.append(dict(attrs)['href'])
        if tag=='br': self.parts.append('\n')
def main(source):
    posts=[]; report=[]
    output=ROOT/'public/assets/hitech/blog'; output.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(source/'Hi-Tech Protection Security Blog Images.zip') as images:
        for prefix,category in zip(ORDER,CATEGORIES):
            matches=list(source.glob(prefix+'*.docx'))
            assert len(matches)==1, matches
            file=matches[0]
            with zipfile.ZipFile(file) as doc:
                body=ET.fromstring(doc.read('word/document.xml')).find(W+'body')
                rels={x.attrib['Id']:x.attrib['Target'] for x in ET.fromstring(doc.read('word/_rels/document.xml.rels'))}
                ps=list(body.findall(W+'p'))
                metaTitle=text(ps[0]).split(': ',1)[1]; metaDescription=text(ps[1]).split(': ',1)[1]; slug=text(ps[2]).split(': ',1)[1]; title=text(ps[3])
                altPs=[p for p in ps if text(p).lstrip().startswith('Alt txt')]
                assert len(altPs)==1
                alt=text(altPs[0]).split(': ',1)[1]
                paths={}; dimensions={}
                for kind in ['Main','Internal']:
                    name=f'Hi-Tech Protection Security Blog Images/({kind} Image) {file.stem}.png'
                    image=Image.open(io.BytesIO(images.read(name)))
                    path=output/f'{slug}-{kind.lower()}.webp'
                    if not path.exists(): image.save(path,'WEBP',lossless=True,method=6)
                    with Image.open(path) as check:
                        assert check.size==image.size
                        assert check.convert('RGBA').tobytes()==image.convert('RGBA').tobytes()
                    paths[kind]='/'+path.relative_to(ROOT/'public').as_posix(); dimensions[kind]=image.size
                def inline(el):
                    if el.tag==W+'t': return escape(el.text or '')
                    if el.tag==W+'tab': return '\t'
                    if el.tag==W+'br': return '<br>'
                    if el.tag in [W+'drawing',W+'pPr',W+'rPr']: return ''
                    value=''.join(inline(c) for c in el)
                    if el.tag==W+'hyperlink':
                        href=rels.get(el.get(R+'id')) or '#'+el.get(W+'anchor','')
                        assert href.startswith(('https://','http://','mailto:','tel:','#')), href
                        return f'<a href="{escape(href,quote=True)}">{value}</a>'
                    if el.tag==W+'r':
                        props=el.find(W+'rPr')
                        if props is not None:
                            if props.find(W+'b') is not None and props.find(W+'b').get(W+'val')!='0': value='<strong>'+value+'</strong>'
                            if props.find(W+'i') is not None and props.find(W+'i').get(W+'val')!='0': value='<em>'+value+'</em>'
                    return value
                numbering=ET.fromstring(doc.read('word/numbering.xml'))
                nums={x.get(W+'numId'):x.find(W+'abstractNumId').get(W+'val') for x in numbering.findall(W+'num')}
                abstracts={x.get(W+'abstractNumId'):x for x in numbering.findall(W+'abstractNum')}
                excluded={id(p) for p in ps[:4]+altPs}
                expected=[]; expectedLinks=[]; blocks=[]; listTag=None; listId=None
                def closeList():
                    nonlocal listTag,listId
                    if listTag: blocks.append('</'+listTag+'>'); listTag=None; listId=None
                def paragraph(p):
                    value=inline(p); style=p.find(W+'pPr/'+W+'pStyle')
                    heading=style.get(W+'val','') if style is not None else ''
                    level=int(heading[-1]) if re.fullmatch(r'Heading[1-6]',heading) else None
                    return f'<h{min(6,max(2,level))}>{value}</h{min(6,max(2,level))}>' if level else '<p>'+value+'</p>'
                for el in body:
                    if el.tag==W+'sectPr' or (id(el) in excluded and el.find('.//'+W+'drawing') is None): continue
                    # The supplied internal image occupies the original embedded-image position.
                    if el.find('.//'+W+'drawing') is not None:
                        closeList(); w,h=dimensions['Internal']; blocks.append(f'<img src="{paths["Internal"]}" alt="{escape(alt,quote=True)}" width="{w}" height="{h}" loading="lazy" decoding="async">')
                    if id(el) in excluded or not text(el): continue
                    expected.append(text(el))
                    expectedLinks.extend(rels[x.get(R+'id')] for x in el.iter(W+'hyperlink') if x.get(R+'id'))
                    if el.tag==W+'tbl':
                        closeList(); rows=[]
                        for rowIndex,row in enumerate(el.findall(W+'tr')):
                            cells=[]
                            for cell in row.findall(W+'tc'):
                                tag='th' if rowIndex==0 else 'td'
                                cells.append('<'+tag+(' scope="col"' if tag=='th' else '')+'>'+''.join(paragraph(p) for p in cell.findall(W+'p'))+'</'+tag+'>')
                            rows.append('<tr>'+''.join(cells)+'</tr>')
                        blocks.append('<div class="table-scroll" tabindex="0" role="region" aria-label="Article comparison"><table>'+''.join(rows)+'</table></div>'); continue
                    num=el.find(W+'pPr/'+W+'numPr')
                    if num is not None:
                        numId=num.find(W+'numId').get(W+'val'); level=num.find(W+'ilvl'); level=level.get(W+'val') if level is not None else '0'
                        fmt=abstracts[nums[numId]].find(f'{W}lvl[@{W}ilvl="{level}"]/{W}numFmt').get(W+'val')
                        tag='ul' if fmt=='bullet' else 'ol'
                        if listTag!=tag or listId!=numId:
                            closeList(); blocks.append('<'+tag+'>'); listTag=tag; listId=numId
                        blocks.append('<li>'+inline(el)+'</li>')
                    else: closeList(); blocks.append(paragraph(el))
                closeList(); html=''.join(blocks)
                reader=TextReader(); reader.feed(html)
                assert ''.join(reader.parts)==''.join(expected), file.name+' text mismatch'
                assert reader.links==expectedLinks, file.name+' link mismatch'
                paragraphs=[text(p) for p in ps[4:] if text(p) and not text(p).lstrip().startswith('Alt txt') and p.find(W+'pPr/'+W+'pStyle') is None]
                posts.append(dict(slug=slug,title=title,metaTitle=metaTitle,metaDescription=metaDescription,category=category,image=paths['Main'],imageAlt=title,internalImage=paths['Internal'],internalImageAlt=alt,imageWidth=dimensions['Main'][0],imageHeight=dimensions['Main'][1],paragraphs=paragraphs,contentHtml=html))
                report.append(dict(source=file.name,slug=slug,textExact=True,hyperlinksExact=True,hyperlinks=len(expectedLinks),tables=len(body.findall(W+'tbl')),imagesLossless=True))
                print(f'Imported {file.name}: {len(expectedLinks)} links, exact text, 2 lossless WebP images',flush=True)
    (ROOT/'src/data/blogPosts.js').write_text('export const blogPosts = '+json.dumps(posts,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
    (ROOT/'docs/blog-import-verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
if __name__=='__main__':
    parser=argparse.ArgumentParser(); parser.add_argument('source',type=Path); main(parser.parse_args().source)
