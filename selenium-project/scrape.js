const { Builder, By } = require('selenium-webdriver');
const fs = require('fs');

async function openBooksToScrape() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        await driver.get('https://books.toscrape.com/');
        await driver.manage().window().maximize();

        let title = [];
        let price = [];

        for (let page = 1; page <= 2; page++) {
            await driver.sleep(2000);

            let books = await driver.findElements(By.css('.product_pod'));

            for (let book of books) {
                let bookTitle = await book.findElement(By.css('h3 a')).getAttribute('title');
                let priceText = await book.findElement(By.css('.price_color')).getText();
                
                title.push(bookTitle);
                price.push(priceText);
            }

            if (page < 2) {
                let nextButton = await driver.findElement(By.css('.next a'));
                await nextButton.click();
            }
        }

        // Write CSV after collecting all data
        let cvsContent = 'Title,Price\n';
        for (let i = 0; i < title.length; i++) {
            cvsContent += `"${title[i]}","${price[i]}"\n`;
        }
        fs.writeFileSync('books.csv', cvsContent);

    } catch (error) {
        console.error('Error:', error);
    } finally { 
        await driver.quit();
    }
}

openBooksToScrape();