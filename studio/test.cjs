const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const base = 'http://127.0.0.1:4187/';
async function audit(page) {
  await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
  const problems = await page.evaluate(async () => {
    const results = await axe.run({runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
    return results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
  });
  assert.deepEqual(problems,[]);
}
async function run(browser) {
  const page=await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'reduce'});
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://api.github.com/**',r=>r.fulfill({json:[
    {owner:{login:'razavioo'},name:'sample',pushed_at:'2026-02-01T10:00:00Z'},
    {owner:{login:'razavioo'},name:'hidden',private:true,pushed_at:'2026-02-01T10:00:00Z'}
  ]}));
  await page.goto(base);
  assert.match(await page.title(),/Seyyed Emad Razavi/);
  assert.equal(await page.locator('section').count(),10);
  assert.equal(await page.locator('h1').textContent(),'Hello, I’m Emad.');
  await page.locator('#hello canvas').waitFor();
  await page.getByRole('button',{name:'Index'}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog').isVisible(),false);
  await page.getByRole('button',{name:'Index'}).click();
  await page.locator('dialog a[href="#resanim"]').click();
  await page.locator('#resanim canvas').waitFor();
  assert.equal(await page.locator('.counter b').textContent(),'07');
  assert.equal(await page.locator('dialog').isVisible(),false);
  const cord=page.locator('.cord path').nth(6);
  const start=await cord.getAttribute('d');
  const box=await page.locator('#resanim canvas').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.64,box.y+box.height/2,{steps:4});
  await page.waitForFunction(d=>document.querySelectorAll('.cord path')[6].getAttribute('d')!==d,start);
  await page.mouse.up();
  for(let i=0;i<10;i++){
    await page.locator('.rail a').nth(i).click();
    await page.locator('section').nth(i).locator('canvas').waitFor();
    assert.equal(await page.locator('.counter b').textContent(),String(i+1).padStart(2,'0'));
  }
  await page.locator('#repos a[href$="/sample"]').waitFor({state:'attached'});
  assert.equal(await page.locator('#repos a').count(),1);
  await page.locator('.next').click();
  await page.locator('#hello canvas').waitFor();
  await audit(page);
  await page.locator('.theme').click();
  await page.reload();
  await page.locator('html[data-theme=dark]').waitFor();
  await audit(page);
  for(const [width,height] of [[320,568],[375,667],[390,844],[768,1024],[844,390],[1024,768],[1600,900]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
    assert(await page.evaluate(()=>document.querySelector('.tools').getBoundingClientRect().left>document.querySelector('.brand').getBoundingClientRect().right),'header overlap at '+width);
  }
  assert.deepEqual(errors,[]);
  const flat=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await flat.route('**/scene.js',r=>r.abort());
  await flat.route('https://api.github.com/**',r=>r.fulfill({status:403}));
  await flat.goto(base+'#lately');
  await flat.locator('.rail a[aria-current][href="#lately"]').waitFor({state:'attached'});
  assert.equal(await flat.locator('canvas').count(),0);
  assert.equal(await flat.locator('#repos a').count(),3);
  assert(await flat.locator('#lately figure img').isVisible());
  await flat.goto(base+'404.html');
  await flat.locator('a').click();
  assert.equal(flat.url(),base);
  const staticPage=await browser.newPage({javaScriptEnabled:false});
  await staticPage.goto(base);
  assert.equal(await staticPage.locator('figure img').count(),10);
  console.log('Passed navigation, 3D interaction, fallback, feed, responsive layout, theme and accessibility checks.');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  try {await run(browser)} finally {await browser.close()}
})()
