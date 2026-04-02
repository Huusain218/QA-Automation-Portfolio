// Import the Builder class from selenium-webdriver
const { Builder, By } = require('selenium-webdriver');
const fs = require('fs');

async function openGoogleInChrome() {
    let driver = await new Builder().forBrowser('chrome').build();
    await driver.get('https://the-internet.herokuapp.com/login');
    await driver.manage().window().maximize();

    await driver.sleep(3000);

    // Click on the search box using XPath
    const usernameField = await driver.findElement(By.xpath('//*[@id="username"]'));
    await usernameField.sendKeys('tomsmith');
    
    await driver.sleep(2000);
    const passwordField = await driver.findElement(By.xpath('//*[@id="password"]'));
    await passwordField.sendKeys('SuperSecretPassword');
    

    const loginButton = await driver.findElement(By.xpath('//*[@id="login"]/button/i'));
    await loginButton.click();

    await driver.sleep(3000);


try {
    const successMessage = await driver.findElement({ css: '.flash.success' });
    console.log('Login successful:');
    // Take screenshot on success
    const screenshot = await driver.takeScreenshot();
    fs.writeFileSync('success.png', screenshot, 'base64');
} catch (error) {
    console.log('Login failed:');
    // Take screenshot on failure
    const screenshot = await driver.takeScreenshot();
    fs.writeFileSync('fail.png', screenshot, 'base64');
}


    const logoutButton = await driver.findElement(By.xpath('//*[@id="content"]/div/a/i'));
    await logoutButton.click();

    // Wait for 3 seconds
    

    // Close the driver

    await driver.quit();
    
}

openGoogleInChrome();