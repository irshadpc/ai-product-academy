from pathlib import Path
p=Path(__file__).resolve().parent
(p/'index.html').write_text((p/'index.template.html').read_text().replace('/*__DATA__*/',(p/'data.js').read_text()))
