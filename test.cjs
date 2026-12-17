const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
  fs.mkdirSync('.test-output',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(2800);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const click=sel=>page.locator(sel).first().click();
    const snap=name=>page.screenshot({path:'.test-output/'+name+'.jpg',quality:90});
    const count=async n=>assert.equal(await page.locator('#grid .card').count(),n);
    await page.goto(pathToFileURL(process.cwd()+'/index.html').href);
    await page.evaluate(()=>document.fonts.ready);
    for(const width of [1440,1024,840,768,690,390,320]) {
      await page.setViewportSize({width,height:width>=1000?1000:844});
      await snap(width);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    }
    await page.setViewportSize({width:390,height:844});
    await click('.leather');
    await snap('detail');
    await click('[data-action=add]');
    assert.ok(await page.locator('.error').innerText());
    await click('[data-size=M]');
    await click('[data-action=add]');
    await snap('cart');
    await click('[data-change="1"]');
    await page.reload();
    assert.equal(await page.locator('#counter').innerText(),'2');
    await click('.tools [data-action=cart]');
    await click('[data-change="-1"]');
    await click('[data-change="-1"]');
    await click('[data-action=close]');
    await click('.mobile');
    await click('.menu [data-group="Výprodej"]');
    await count(3);
    await click('[data-filter=Boty]');
    await count(1);
    await click('[data-save=boty]');
    await page.reload();
    await click('.tools [data-action=favorites]');
    await click('dialog [data-save=boty]');
    await click('[data-action=close]');
    await click('[data-action=search]');
    await page.fill('input','cepice');
    await click('dialog [data-product=cepice]');
    await click('[data-action=add]');
    assert.match(await page.locator('.total').innerText(),/569/);
    await click('[data-action=checkout]');
    for(const [name,value] of Object.entries({name:'Test Test',email:'test@example.com',address:'Test 1',city:'Praha',postcode:'123 45'})) await page.fill('[name='+name+']',value);
    await click('[type=submit]');
    assert.equal(await page.locator('#title').innerText(),'Hotovo');
    await click('[data-action=close]');
    await page.setViewportSize({width:1280,height:850});
    await click('.more');
    await count(12);
    assert.ok(await page.locator('.more').isHidden());
    assert.ok(await page.locator('#all').isHidden());
    assert.ok(await page.evaluate(()=>document.fonts.check('16px Inter','Česká móda')));
    await snap('catalog');
    for (const width of [320,390,680,820,840,1024,1440]) {
      await page.setViewportSize({width,height:800});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    }
    await page.selectOption('#sort','asc');
    assert.equal(await page.locator('.product').first().getAttribute('data-product'),'cepice');
    await page.waitForFunction(()=>[...document.images].every(img=>img.naturalWidth));
    await click('header [data-group="Muži"]');
    await click('header [data-category="Boty"]');
    await count(2);
    await click('.hero .primary');
    await count(10);
    assert.deepEqual(errors,[]);
    console.log("OK");
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

