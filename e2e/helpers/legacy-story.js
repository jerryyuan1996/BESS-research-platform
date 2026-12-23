// Exercise saved original-story links after the second visible entrance retires.
// The saved link starts a document navigation. The dialog belongs to the new document.
export async function openLegacyStory(page){
 await page.locator('.public-story-trigger').waitFor();
 const url=new URL(page.url());url.searchParams.set('view','story');url.searchParams.set('chapter','opening');url.searchParams.delete('shot');
 await Promise.all([
  page.waitForURL(url.href,{waitUntil:'load',timeout:15000}),
  page.evaluate(href=>{const link=document.createElement('a');link.href=href;document.body.append(link);link.click();link.remove();},url.href)
 ]);
 await page.locator('#overview .public-story-trigger').waitFor({state:'visible',timeout:15000});
}
