# Makes the menu language packs (packs/*.vsix) from Microsoft's vscode-loc repository (MIT).
# usage: python3 scripts/packs.py <vscode-loc checkout>
import json, os, re, sys, zipfile
src = os.path.join(sys.argv[1], 'i18n'); out = os.path.join(os.path.dirname(__file__), '..', 'extensions', 'box2-studio', 'packs'); os.makedirs(out, exist_ok=True)
mit = open(os.path.join(sys.argv[1], 'LICENSE.md'), encoding='utf8').read() if os.path.exists(os.path.join(sys.argv[1], 'LICENSE.md')) else open(os.path.join(sys.argv[1], 'LICENSE'), encoding='utf8').read()
for d in sorted(os.listdir(src)):
    p = json.load(open(os.path.join(src, d, 'package.json'), encoding='utf8')); loc = p['contributes']['localizations'][0]; i = loc['languageId'].lower()
    if 'qps' in i: continue
    # only the parts Devly has
    loc['translations'] = [t for t in loc['translations'] if not t['id'].startswith(('GitHub.', 'github.copilot'))]
    m = {'name': f'devly-menus-{i}', 'displayName': f"{loc['localizedLanguageName']}: menus of Devly", 'description': f"{loc['languageName']} menus. Translations by Microsoft and its community (vscode-loc, MIT licence).", 'version': p['version'], 'publisher': 'box2studio', 'license': 'MIT', 'engines': p['engines'], 'categories': ['Language Packs'], 'contributes': {'localizations': [loc]}}
    with zipfile.ZipFile(os.path.join(out, i + '.vsix'), 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.writestr('[Content_Types].xml', '<?xml version="1.0" encoding="utf-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension=".json" ContentType="application/json"/><Default Extension=".vsixmanifest" ContentType="text/xml"/><Default Extension=".md" ContentType="text/markdown"/></Types>')
        z.writestr('extension.vsixmanifest', f'<?xml version="1.0" encoding="utf-8"?><PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011"><Metadata><Identity Language="en-US" Id="{m["name"]}" Version="{m["version"]}" Publisher="box2studio"/><DisplayName>{m["displayName"]}</DisplayName><Description xml:space="preserve">{m["description"]}</Description><Categories>Language Packs</Categories></Metadata><Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation><Dependencies/><Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/></Assets></PackageManifest>')
        z.writestr('extension/package.json', json.dumps(m, ensure_ascii=False, indent=1)); z.writestr('extension/LICENSE.md', mit)
        for t in loc['translations']:
            s = open(os.path.join(src, d, t['path']), encoding='utf-8-sig').read()
            z.writestr('extension/' + t['path'].lstrip('./'), re.sub(r'Visual Studio Code|VS ?Code', 'Devly', s))
    print(i, os.path.getsize(os.path.join(out, i + '.vsix')) // 1024, 'KB')
