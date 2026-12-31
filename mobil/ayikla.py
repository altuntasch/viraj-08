"""GitHub Pages'e özgü parçaları (<!--gh--> ... <!--/gh-->) çıkarıp claude.ai sürümlerini yazar"""
import re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + "/..")
SAYFA = {"mobil/index.html": ("yayin/mobil", [('href="mobil/mobil.css"', 'href="mobil.css"'), ('src="mobil/mobil.js"', 'src="mobil.js"')]),
         "index.html": ("yayin/sayfa", [('<a href="mobil/">', '<a href="https://claude.ai/artifact/YFxRaKZr8viFBuPsRyDsdy" target="_blank" rel="noopener">')])}
for kaynak, (hedef, L) in SAYFA.items():
    s = re.sub(r"<!--gh-->.*?<!--/gh-->\n?", "", open(kaynak).read(), flags=re.S)
    for a, b in L:
        assert s.count(a) == 1, a
        s = s.replace(a, b)
    open(hedef + "/index.html", "w").write(s)
