"""Puts the libraries and src/ together into one index.html. Usage: python3 build.py three.min.js peerjs.min.js"""
import sys,re,pathlib,re
here=pathlib.Path(__file__).parent;src=here/'src'
js=[pathlib.Path(p).read_text() for p in sys.argv[1:3]]+[re.sub(r'//#include (\S+)',lambda m:(src/m[1]).read_text(),(src/f).read_text()).replace('//#include explore.js',(src/'explore.js').read_text()) for f in('world.js','knock.js','shapes.js','yards.js','valley.js','levels.js','stations.js','edge.js','places.js','base.js','outland.js','city.js','airport.js','farplaces.js','lived.js','around.js','grounds.js','details.js','streets.js','hospital.js','locked.js','questdata.js','storyplaces.js','shelter.js','towers.js','uppers.js','models.js','net.js','items.js','bodyitems.js','carmodel.js','props.js','pantry.js','vices.js','wardrobe.js','packs.js','ownclothes.js','outposts.js','game.js')]
tags=''.join('<script>\n'+j.replace('</script','<\\/script').replace('//# sourceMappingURL','// map')+'\n</script>\n' for j in js)
(here/'index.html').write_text((src/'page.html').read_text().replace('/*FONTS*/',(src/'fonts.css').read_text()).replace('<!--SCRIPTS-->',tags))
