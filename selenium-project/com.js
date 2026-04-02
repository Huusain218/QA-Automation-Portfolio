const fs = require('fs');
const csv = require('csv-parser');
const { Builder, By } = require('selenium-webdriver');

let savedData = [];

fs.createReadStream('books.csv')
  .pipe(csv())
  .on('data', (row) => {
    savedData.push(row);
  })
  .on('end', async () => {  
    console.log('CSV file successfully processed');
    console.log('Sample row:', savedData[0]); // للتأكد من الأعمدة
    runPriceVerificationTest();
  });

async function runPriceVerificationTest() {
    let driver = await new Builder().forBrowser('chrome').build();
    await driver.manage().window().maximize();

    let discrepancies = [];
    let results = [];

    try {
        let currentData = [];

        for (let page = 1; page <= 2; page++) {
            if (page === 1) {
                await driver.get('https://books.toscrape.com/');
            }

            await driver.sleep(2000);

            let books = await driver.findElements(By.css('.product_pod'));

            for (let book of books) {
                let title = await book.findElement(By.css('h3 a')).getAttribute('title');
                let price = await book.findElement(By.css('.price_color')).getText();
                currentData.push({ title, price });
            }

            if (page < 2) {
                let nextButton = await driver.findElement(By.css('.next a'));
                await nextButton.click();
            }
        }

        for (let i = 0; i < savedData.length; i++) {

            let row = savedData[i];

        
            let savedTitle = row.title || row.Title || row['Book Title'];
            let savedPrice = row.price || row.Price || row['Book Price'];

            if (!savedTitle) {
                console.log('⚠️ مشكلة في قراءة العنوان:', row);
                continue;
            }

            let currentDataItem = currentData.find(item => item.title === savedTitle);

            if (currentDataItem) {
                if (savedPrice !== currentDataItem.price) {

                    console.log(`❌ Price discrepancy for "${savedTitle}": Saved = ${savedPrice}, Current = ${currentDataItem.price}`);

                    discrepancies.push({
                        title: savedTitle,
                        savedPrice,
                        currentPrice: currentDataItem.price
                    });

                    results.push({ title: savedTitle, status: 'FAIL', savedPrice, currentPrice: currentDataItem.price });

                } else {
                    console.log(`✅ Price verified for "${savedTitle}": ${savedPrice}`);
                    results.push({ title: savedTitle, status: 'PASS', savedPrice });
                }

            } else {
                console.log(`⚠️ Book "${savedTitle}" not found`);
                results.push({ title: savedTitle, status: 'NOT FOUND' });
            }
        }



    } catch (error) {
        console.error('Error:', error);
    } finally {
        await driver.quit();
    }
}