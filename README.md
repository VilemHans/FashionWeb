# FORMA

Český ukázkový obchod s oblečením, obuví a doplňky. Katalog obsahuje 12 produktů s ilustračními fotografiemi vytvořenými pomocí ImageGen. Košík a oblíbené položky se ukládají v prohlížeči. Zkušební objednávka neodesílá údaje a neprovádí platbu.

## Spuštění

Otevřete `index.html` v prohlížeči. Pro spuštění přes lokální server můžete v kořenové složce projektu použít Python 3.

```sh
python -m http.server 5187 --bind 127.0.0.1
```

Poté otevřete [obchod na portu 5187](http://127.0.0.1:5187/).

## Úpravy

- `index.html` obsahuje strukturu stránky a navigaci.
- `style.css` určuje vzhled pro počítač i mobil.
- `obchod.js` obsahuje katalog, ceny, filtry a nákupní postup.
- `assets/` obsahuje obrázky a písmo Inter s [licencí](assets/LICENSE).

## Testování

Test vyžaduje Node.js a nainstalovaný Google Chrome. Spusťte následující příkazy z kořenové složky projektu.

```sh
npm install --no-save --no-package-lock playwright-core@1.66.0
node test.cjs
```

Snímky obrazovky se uloží do `.test-output/`.
